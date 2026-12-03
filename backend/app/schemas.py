# DTO 层 请求/响应的数据形状与校验
from datetime import datetime
from enum import StrEnum
from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict, Field, EmailStr

T = TypeVar("T")

# -----------------分页 Schema-----------------------------
class PageOut(BaseModel, Generic[T]):
    """通用分页信封：items + total 是前端画页码的最小集合。"""
    items: list[T]
    total: int
    skip: int
    limit: int

# -----------------响应 + 异常 Schema-----------------------------
class ApiResponse(BaseModel, Generic[T]):
    code: int = 0
    message: str = 'ok'
    data: T | None = None

class ErrorResponse(BaseModel):
    code: int
    message: str
    data: None = None

# -----------------鉴权 Schema-----------------------------
class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)
    # bcrypt 只处理前 72 字节，超出部分会被静默截断

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    
class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"

# ----------------- Entry Schema-----------------------------
class Mood(StrEnum):
    """继承 str 才能被 JSON 正确序列化。"""
    GREAT = "great"
    OK = "ok"
    BAD = "bad"

class EntryBase(BaseModel):
    title: str = Field(min_length=1, max_length=100, description="标题")
    content: str = Field(min_length=1, description="正文，Markdown")
    tags: list[str] = Field(default_factory=list, description="标签")
    mood: Mood = Mood.OK

class EntryCreate(EntryBase):
    """创建用：字段全部来自用户输入。"""

class EntryUpdate(EntryBase):
    """局部更新用：全部可选，PATCH 语义。"""
    title: str | None = Field(default=None, min_length=1, max_length=100)
    content: str | None = Field(default=None, min_length=1)
    tags: list[str] | None = None
    mood: Mood | None = None

class EntryOut(EntryBase):
    """输出用：包含数据库生成的字段。"""
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
    owner: str