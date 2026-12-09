# backend/models.py
from sqlalchemy import Column, Integer, String, Float, Boolean
from sqlalchemy.orm import declarative_base
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

Base = declarative_base()

class ProductORM(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    pid = Column(String, unique=True, index=True)
    name = Column(String)
    image = Column(String)
    local_image_path = Column(String, nullable=True)
    price = Column(Float)
    shop_name = Column(String)
    sales = Column(Integer)
    commission_rate = Column(String)
    free_sample = Column(Boolean, default=False)
    description = Column(String, nullable=True)

class ProductCreate(BaseModel):
    pid: str; name: str; image: str; price: float; shop_name: str
    sales: int; commission_rate: str; free_sample: bool = False
    description: Optional[str] = None

class ProductUpdate(BaseModel):
    pid: Optional[str] = None; name: Optional[str] = None
    image: Optional[str] = None; price: Optional[float] = None
    shop_name: Optional[str] = None; sales: Optional[int] = None
    commission_rate: Optional[str] = None; free_sample: Optional[bool] = None
    description: Optional[str] = None

class ProductRead(BaseModel):
    id: int; pid: str; name: str; image: str
    local_image_path: Optional[str] = None; price: float; shop_name: str
    sales: int; commission_rate: str; free_sample: bool
    description: Optional[str] = None
    class Config: from_attributes = True

class ProductPage(BaseModel):
    total: int
    products: List[ProductRead]

class SampleORM(Base):
    __tablename__ = "samples"
    id = Column(Integer, primary_key=True, index=True)
    import_date = Column(String); pid = Column(String, unique=True, index=True)
    person_in_charge = Column(String); address = Column(String)
    recipient = Column(String); phone = Column(String); image = Column(String)
    shipping_status = Column(String); receipt_verified = Column(String)

class SampleCreate(BaseModel):
    import_date: str; pid: str; person_in_charge: str; address: str
    recipient: str; phone: str; image: str; shipping_status: str
    receipt_verified: str

class SampleRead(SampleCreate):
    id: int
    class Config: from_attributes = True

class SamplePage(BaseModel):
    total: int
    samples: List[SampleRead]

class UserORM(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String); role = Column(String, default="staff")

class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str
    role: str = "staff"

class UserRead(UserBase):
    id: int; role: str
    class Config: from_attributes = True

class Token(BaseModel):
    access_token: str; token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class CustomPageORM(Base):
    __tablename__ = "custom_pages"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False) # 页面名称，如 "飞书文档"
    url: Mapped[str] = mapped_column(String(500), nullable=False) # 要嵌入的网址
    
class CustomPageRead(BaseModel):
    id: int
    name: str
    url: str

class CustomPageCreate(BaseModel):
    name: str
    url: str    