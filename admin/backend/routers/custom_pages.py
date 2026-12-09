# backend/routers/custom_pages.py
from typing import List, Annotated
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

# [核心修正] 从新的 dependencies.py 导入
import models
from dependencies import get_db_session, get_current_user, get_current_admin_user


router = APIRouter(
    prefix="/custom-pages",
    tags=["Custom Pages"]
)

@router.get("/", response_model=List[models.CustomPageRead])
async def get_custom_pages(
    session: Annotated[AsyncSession, Depends(get_db_session)],
    current_user: Annotated[models.UserORM, Depends(get_current_user)]
):
    query = select(models.CustomPageORM).order_by(models.CustomPageORM.id)
    result = await session.execute(query)
    pages = result.scalars().all()
    return pages

@router.post("/", response_model=models.CustomPageRead, status_code=status.HTTP_201_CREATED)
async def create_custom_page(
    page_data: models.CustomPageCreate,
    session: Annotated[AsyncSession, Depends(get_db_session)],
    current_admin: Annotated[models.UserORM, Depends(get_current_admin_user)]
):
    new_page = models.CustomPageORM(**page_data.dict())
    session.add(new_page)
    await session.commit()
    await session.refresh(new_page)
    return new_page

@router.delete("/{page_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_custom_page(
    page_id: int,
    session: Annotated[AsyncSession, Depends(get_db_session)],
    current_admin: Annotated[models.UserORM, Depends(get_current_admin_user)]
):
    result = await session.execute(select(models.CustomPageORM).where(models.CustomPageORM.id == page_id))
    page_to_delete = result.scalar_one_or_none()
    if page_to_delete is None:
        raise HTTPException(status_code=404, detail="Page not found")
    await session.delete(page_to_delete)
    await session.commit()
    return