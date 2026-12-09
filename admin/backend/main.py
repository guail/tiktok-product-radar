# backend/main.py (最终正确版)
import logging
from typing import List, Annotated
from fastapi import FastAPI, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

import models
from database import engine
from routers import products, samples, custom_pages, auth
from dependencies import DBSession, get_current_user

# --- 日志配置 ---
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

# --- FastAPI 实例 ---
app = FastAPI()

# --- 静态文件和中间件 ---
app.mount("/static", StaticFiles(directory="static"), name="static")

# [核心修正]
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://your-domain.example",
    "https://your-domain.example"
    "http://127.0.0.1:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 挂载路由 ---
app.include_router(auth.router, prefix="/api")
app.include_router(products.router, prefix="/api")
app.include_router(samples.router, prefix="/api")
app.include_router(custom_pages.router, prefix="/api")

# --- [核心修正] 将 get_unique_shops 接口放在这里 ---
@app.get("/api/shops", response_model=List[str])
async def get_unique_shops(
    session: DBSession,
    current_user: Annotated[models.UserORM, Depends(get_current_user)]
):
    query = select(models.ProductORM.shop_name).distinct()
    result = await session.execute(query)
    shops = result.scalars().all()
    return shops

# --- 启动事件 ---
@app.on_event("startup")
async def on_startup():
    async with engine.begin() as conn:
        await conn.run_sync(models.Base.metadata.create_all)