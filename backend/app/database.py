from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from .settings import settings

def _async_url(url: str) -> str:
    """把 sqlite:///x.db 变成 sqlite+aiosqlite:///x.db。"""
    if url.startswith('sqlite:///'):
        return url.replace("sqlite:///", "sqlite+aiosqlite:///", 1)
    return url

# SQLite 用 aiosqlite 时不需要 check_same_thread（异步驱动自己管）
engine = create_async_engine(
    _async_url(settings.database_url),
    echo=False,   # 想看 SQL 就改 True
)

SessionLocal = async_sessionmaker(
    bind=engine,
    expire_on_commit=False,  # 不自动过期，避免 ORM 对象失效 (commit 后对象仍可读，不用重新查)
    autoflush=False,  # 手动 flush，避免意外 SQL
)

async def get_db() -> AsyncIterator[AsyncSession]:
    """依赖注入：获取数据库会话，使用完自动关闭。"""
    async with SessionLocal() as session:
        yield session