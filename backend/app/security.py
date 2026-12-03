from datetime import datetime, timedelta, timezone

import jwt
from passlib.context import CryptContext

from .settings import settings

# bcrypt 会自动加盐；deprecated="auto" 让将来换算法平滑

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(plain: str) -> str:
    return pwd_context.hash(plain)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def create_access_token(subject: str, expires_minutes: int | None = None) -> str:
    """subject 一般放 user_id（字符串）。"""
    minutes = expires_minutes or settings.access_token_expire_minutes
    now = datetime.now(timezone.utc)
    payload = {
        'sub': subject,
        'iat': int(now.timestamp()),
        'exp': int((now + timedelta(minutes=minutes)).timestamp()),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)

# 验签 + 查过期 + 还原 payload
def decode_token(token: str) -> dict:
    """解码并验签；过期/篡改会抛 jwt.PyJWTError 的子类。"""
    return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])