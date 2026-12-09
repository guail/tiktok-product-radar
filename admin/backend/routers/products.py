# backend/routers/products.py
from typing import Optional, List, Annotated
from fastapi import APIRouter, Query, HTTPException, status, Depends
from sqlalchemy import select, or_, func
from sqlalchemy.ext.asyncio import AsyncSession
import httpx
import re
import json

import models
import security
from dependencies import get_db_session, get_current_user, get_current_admin_user
from utils import download_image

router = APIRouter(
    prefix="/products",
    tags=["Products"]
)

@router.get("/", response_model=models.ProductPage)
async def list_products(
    session: Annotated[AsyncSession, Depends(get_db_session)],
    current_user: Annotated[models.UserORM, Depends(get_current_user)],
    q: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    is_sample: Optional[bool] = Query(None),
    is_filmed: Optional[bool] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(10, le=100),
):
    skip = (page - 1) * limit
    base_query = select(models.ProductORM)
    if q:
        base_query = base_query.where(or_(models.ProductORM.pid.contains(q), models.ProductORM.name.contains(q)))
    if category:
        base_query = base_query.where(models.ProductORM.shop_name == category)
    if is_sample:
        base_query = base_query.where(or_(
            models.ProductORM.name.contains("样品"), 
            models.ProductORM.name.contains("禁售")
        ))
    if is_filmed:
        base_query = base_query.where(models.ProductORM.free_sample == True)

    count_query = select(func.count()).select_from(base_query.subquery())
    total_result = await session.execute(count_query)
    total = total_result.scalar_one()
    data_query = base_query.order_by(models.ProductORM.id.desc()).offset(skip).limit(limit)
    data_result = await session.execute(data_query)
    products_orm = data_result.scalars().all()
    return models.ProductPage(total=total, products=products_orm)

@router.post("/", response_model=models.ProductRead)
async def add_product(
    product: models.ProductCreate,
    session: Annotated[AsyncSession, Depends(get_db_session)],
    current_admin: Annotated[models.UserORM, Depends(get_current_admin_user)]
):
    existing_product_result = await session.execute(select(models.ProductORM).where(models.ProductORM.pid == product.pid))
    if existing_product_result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Product with PID '{product.pid}' already exists."
        )
    orm_product = models.ProductORM(**product.dict())
    if orm_product.image and orm_product.image.startswith('http'):
        local_path = await download_image(orm_product.image, orm_product.pid)
        if local_path:
            orm_product.local_image_path = local_path
    session.add(orm_product)
    await session.commit()
    await session.refresh(orm_product)
    return orm_product

@router.put("/pid/{pid}", response_model=models.ProductRead)
async def update_product_by_pid(
    pid: str,
    product_update: models.ProductUpdate,
    session: Annotated[AsyncSession, Depends(get_db_session)],
    current_admin: Annotated[models.UserORM, Depends(get_current_admin_user)]
):
    result = await session.execute(select(models.ProductORM).where(models.ProductORM.pid == pid))
    db_product = result.scalar_one_or_none()
    if db_product is None:
        raise HTTPException(status_code=404, detail=f"Product with PID '{pid}' not found")
    
    update_data = product_update.dict(exclude_unset=True)
    
    if "image" in update_data and update_data["image"] and update_data["image"].startswith('http'):
        if update_data["image"] != db_product.image:
            local_path = await download_image(update_data["image"], pid)
            if local_path:
                update_data['local_image_path'] = local_path
    
    for key, value in update_data.items():
        setattr(db_product, key, value)
        
    session.add(db_product)
    await session.commit()
    await session.refresh(db_product)
    return db_product

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: int,
    session: Annotated[AsyncSession, Depends(get_db_session)],
    current_admin: Annotated[models.UserORM, Depends(get_current_admin_user)]
):
    result = await session.execute(select(models.ProductORM).where(models.ProductORM.id == product_id))
    product_to_delete = result.scalar_one_or_none()
    if product_to_delete is None:
        raise HTTPException(status_code=404, detail="Product not found")
    await session.delete(product_to_delete)
    await session.commit()
    return

@router.post("/refresh-images")
async def refresh_all_images(
    session: Annotated[AsyncSession, Depends(get_db_session)],
    current_admin: Annotated[models.UserORM, Depends(get_current_admin_user)]
):
    query = select(models.ProductORM).where(models.ProductORM.local_image_path == None, models.ProductORM.image.startswith('http'))
    result = await session.execute(query)
    products_to_update = result.scalars().all()
    updated_count = 0
    log = []
    for product in products_to_update:
        local_path = await download_image(product.image, product.pid)
        if local_path:
            product.local_image_path = local_path
            session.add(product)
            updated_count += 1
        else:
            log.append(f"PID {product.pid} 的图片下载失败。")
    if updated_count > 0:
        await session.commit()
    return {"message": f"刷新完成！成功更新了 {updated_count} 个商品的本地图片。", "log": log}

@router.post("/batch-update-samples", status_code=status.HTTP_200_OK)
async def batch_update_sample_products(
    session: Annotated[AsyncSession, Depends(get_db_session)],
    current_admin: Annotated[models.UserORM, Depends(get_current_admin_user)]
):
    new_name = "地区禁售"
    new_image_path = "/static/product_images/region_banned.jpg"
    query = select(models.ProductORM).where(models.ProductORM.name.contains("样品"))
    result = await session.execute(query)
    products_to_update = result.scalars().all()

    if not products_to_update:
        return {"message": "未找到任何名称包含“样品”的商品。"}

    for product in products_to_update:
        product.name = new_name
        product.local_image_path = new_image_path
        product.image = ""
    await session.commit()
    return {"message": f"操作成功！共更新了 {len(products_to_update)} 个商品。"}


@router.get("/scrape/{pid}")
async def scrape_product_info(
    pid: str,
    current_user: Annotated[models.UserORM, Depends(get_current_user)]
):
    url = f"https://www.tiktok.com/shop/pdp/{pid}"
    headers = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36" }
    proxies = { "http://": "http://127.0.0.1:7890", "https://": "http://127.0.0.1:7890" }
    try:
        async with httpx.AsyncClient(proxies=proxies) as client:
            response = await client.get(url, headers=headers, follow_redirects=True, timeout=20.0)
            response.raise_for_status()
        html_content = response.text
        match = re.search(r'<script id="__MODERN_ROUTER_DATA__" type="application/json">(.*?)</script>', html_content)
        if not match:
            raise HTTPException(status_code=500, detail="在页面中找不到数据脚本。")
        router_data = json.loads(match.group(1))
        product_info_data = router_data.get("loaderData", {}).get(next(iter(router_data.get("loaderData", {})), None), {}).get("component_data", {}).get("product_info", {})
        title = product_info_data.get("product_base", {}).get('title')
        images = [img['url_list'][0] for img in product_info_data.get("product_base", {}).get('images', []) if img.get('url_list')]
        price = product_info_data.get("product_base", {}).get('price', {}).get('real_price', {}).get('price_str')
        return { "pid": pid, "title": title, "price": price, "main_image": images[0] if images else None, "all_images": images }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"抓取或解析时发生未知错误: {str(e)}")

