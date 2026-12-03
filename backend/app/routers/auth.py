from fastapi import APIRouter, Depends ,HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db
from ..deps import get_current_user
from ..models import User
from ..schemas import TokenOut, UserRegister, UserOut
from ..security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=['auth'])

@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
async def register(payload: UserRegister, db: AsyncSession = Depends(get_db)) -> UserOut:
    # 根据email查询用户是否存在
    stmt = (select(User).where(User.email == payload.email))
    exists = (await db.execute(stmt)).scalar_one_or_none()
    if exists:
        raise HTTPException(status_code=400, detail="邮箱已注册")
    user = User(email=payload.email, hashed_password=hash_password(payload.password))
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user

@router.post("/login", response_model=TokenOut)
async def login(
    form: OAuth2PasswordRequestForm = Depends(OAuth2PasswordRequestForm),
    db: AsyncSession = Depends(get_db)
):
    """OAuth2 规范要求表单提交（application/x-www-form-urlencoded），
    字段名固定为 username / password —— 这也是 Swagger 的 Authorize 按钮能用的原因。
    """
    # 先根据邮箱把用户查出来
    stmt = (select(User).where(User.email == form.username))
    user = (await db.execute(stmt)).scalar_one_or_none()
    # 统一提示，不区分「用户不存在」和「密码错」，避免撞库探测
    if user is None or not verify_password(form.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="邮箱或密码错误",
            headers={"WWW-Authenticate": "Bearer"},
        )
    token = create_access_token(subject=str(user.id))
    return TokenOut(access_token=token)

@router.get("/me", response_model=UserOut)
def me(user : User = Depends(get_current_user)) -> UserOut:
    return user