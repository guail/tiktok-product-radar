# backend/security.py
import os
from datetime import datetime, timedelta
from typing import Optional
from jose import jwt
from passlib.context import CryptContext
from dotenv import load_dotenv
from pathlib import Path

# --- vvv 这是我们修改的核心部分 vvv ---

# 获取当前文件 (security.py) 所在的目录
# Path(__file__) -> 获取当前文件的绝对路径
# .parent -> 获取该路径的父目录 (也就是 backend/ 目录)
current_dir = Path(__file__).parent 
# 构建.env文件的绝对路径 (例如 /path/to/your/project/backend/.env)
env_path = current_dir / '.env'
# 从指定的绝对路径加载环境变量
load_dotenv(dotenv_path=env_path)


# 安全配置
# [核心修改] 从环境变量中读取密钥，如果找不到，则使用一个临时的默认值
SECRET_KEY = os.getenv("SECRET_KEY", "a_temporary_default_key_for_development")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 43200 # 30天 (30 * 24 * 60 分钟)

# 用于密码哈希
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# 密码验证函数
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

# 密码哈希函数
def get_password_hash(password):
    return pwd_context.hash(password)

# 创建 Access Token
def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        # 使用我们上面定义的新时长
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt