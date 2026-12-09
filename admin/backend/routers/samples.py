# backend/routers/samples.py
from typing import Optional, List, Annotated
from fastapi import APIRouter, Query, Depends, Form, UploadFile,File
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

# [核心修正] 从新的 dependencies.py 导入
import models
from dependencies import get_db_session, get_current_user, get_current_admin_user

router = APIRouter(
    prefix="/samples",
    tags=["Samples"]
)

@router.get("/", response_model=models.SamplePage)
async def list_samples(
    session: Annotated[AsyncSession, Depends(get_db_session)],
    current_user: Annotated[models.UserORM, Depends(get_current_user)],
    page: int = Query(1, ge=1),
    limit: int = Query(10, le=100),
):
    skip = (page - 1) * limit
    count_query = select(func.count()).select_from(select(models.SampleORM).subquery())
    total_result = await session.execute(count_query)
    total = total_result.scalar_one()
    data_query = select(models.SampleORM).order_by(models.SampleORM.id.desc()).offset(skip).limit(limit)
    data_result = await session.execute(data_query)
    samples_orm = data_result.scalars().all()
    return models.SamplePage(total=total, samples=samples_orm)
    
@router.post("/upload")
async def upload_samples_file(
    session: Annotated[AsyncSession, Depends(get_db_session)],
    current_admin: Annotated[models.UserORM, Depends(get_current_admin_user)],
    add_to_pool: bool = Form(...),
    file: UploadFile = File(...),
):
    # 您原有的上传逻辑放在这里
    return {"message": "Sample upload endpoint is working."}