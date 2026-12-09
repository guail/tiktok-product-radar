# backend/create_admin.py
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy import select

from models import UserORM
from security import get_password_hash

DATABASE_URL = "sqlite+aiosqlite:///./products.db"
engine = create_async_engine(DATABASE_URL)
AsyncSessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

async def create_user():
    print("--- 创建新用户 ---")
    username = input("请输入用户名 (Username): ")
    password = input("请输入密码 (Password): ")
    role = input("请输入角色 (Role - 'admin' 或 'staff'): ")

    if not all([username, password, role]):
        print("错误：所有字段都不能为空！")
        return
    
    if role not in ["admin", "staff"]:
        print("错误：角色必须是 'admin' 或 'staff'！")
        return

    hashed_password = get_password_hash(password)
    new_user = UserORM(username=username, hashed_password=hashed_password, role=role)

    async with AsyncSessionLocal() as session:
        # 检查用户是否已存在
        result = await session.execute(select(UserORM).where(UserORM.username == username))
        db_user = result.scalar_one_or_none()
        if db_user:
            print(f"错误：用户 '{username}' 已存在！")
            return
        
        session.add(new_user)
        await session.commit()
        print(f"用户 '{username}' 创建成功，角色为 '{role}'！")

if __name__ == "__main__":
    asyncio.run(create_user())