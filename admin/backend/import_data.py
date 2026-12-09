# backend/import_data.py
import sqlite3
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
# 修正导入语句
from models.models import ProductORM 

DATABASE_URL = "sqlite+aiosqlite:///./products.db"
engine = create_async_engine(DATABASE_URL, echo=True)

AsyncSessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

async def import_data():
    async with AsyncSessionLocal() as session:
        data = [
            {"pid": "1", "name": "Product 1", "image": "image1.jpg", "price": 9.99, "shop_name": "Shop A", "sales": 100, "commission_rate": "10%", "free_sample": False, "description": "Description of product 1"},
            {"pid": "2", "name": "Product 2", "image": "image2.jpg", "price": 19.99, "shop_name": "Shop B", "sales": 200, "commission_rate": "15%", "free_sample": True, "description": "Description of product 2"},
        ]

        for product_data in data:
            product = ProductORM(**product_data)
            session.add(product)
        await session.commit()

import asyncio
asyncio.run(import_data())