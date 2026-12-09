"""依赖集中营。get_db 已换成真 Session，路由代码无需改动。
    OAuth2PasswordBearer 作用：
        从请求头 Authorization: Bearer <token> 里把 <token> 抽出来。  
        它不验签、不查库、不判断过期 — 只做“取字符串”这一件事
"""
from fastapi import Depends, Query, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession

from .database import get_db
from .models import User
from .security import decode_token

# tokenUrl 主要给 Swagger 文档用 ：/docs 右上角的 Authorize 按钮点击后，会去请求 /api/auth/login 拿 token
# 它是一个"令牌提取器"——从 HTTP 请求头里把 Bearer <token> 中的 token 拿出来
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

CREDENTIALS_ERROR = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="登录状态无效或已过期",
    headers={"WWW-Authenticate": "Bearer"},
)

# 取 token → 验签 → 查库 → 返回 User
async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
) -> User:
    """解析 Bearer token → 查用户。任何异常统一 401。"""
    try:
       payload = decode_token(token)
       user_id= int(payload['sub'])
    except Exception:   # 过期、签名错、格式错，一律 401
        raise CREDENTIALS_ERROR
    # 签名正确则查询对应用户信息
    user = await db.get(User, user_id)
    if user is None:
        raise CREDENTIALS_ERROR
    return user

def get_admin_user(user: User = Depends(get_current_user)) -> User :
    """子依赖示例：将来加 role 字段后在这里判断。"""
    pass