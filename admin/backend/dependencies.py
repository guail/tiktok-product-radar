# backend/dependencies.py
from typing import Optional, Annotated
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from jose import JWTError, jwt

import models
import security
# [核心修正] 从新的 database.py 文件导入
from database import AsyncSessionLocal

# 数据库会话依赖
async def get_db_session():
    async with AsyncSessionLocal() as session:
        yield session

DBSession = Annotated[AsyncSession, Depends(get_db_session)]

# 用户和认证相关的依赖
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

async def get_user(username: str, session: DBSession):
    result = await session.execute(select(models.UserORM).where(models.UserORM.username == username))
    return result.scalar_one_or_none()

async def get_current_user(session: DBSession, token: Annotated[str, Depends(oauth2_scheme)]):
    credentials_exception = HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Could not validate credentials")
    try:
        payload = jwt.decode(token, security.SECRET_KEY, algorithms=[security.ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = await get_user(username=username, session=session)
    if user is None:
        raise credentials_exception
    return user

async def get_current_admin_user(current_user: Annotated[models.UserORM, Depends(get_current_user)]):
    if current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Operation not permitted")
    return current_user