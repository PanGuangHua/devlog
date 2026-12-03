import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app.database import get_db
from app.main import app
from app.models import Base

@pytest.fixture()
def client(tmp_path):
    """每个用例一个全新的 SQLite 文件，用例结束由 pytest 清理 tmp_path。"""
    db_file = tmp_path / "test.db"
    # Windows 路径含反斜杠，转成 POSIX 风格再拼 URL，避免 SQLAlchemy 解析出错
    db_url = db_file.as_posix()

    # 1) 用同步引擎建表（alembic/建表都不需要异步，简单可靠）
    sync_engine = create_engine(f"sqlite:///{db_url}") # 创建引擎（含连接池）
    Base.metadata.create_all(sync_engine) # 用这个引擎把表建到 test.db 里
    sync_engine.dispose() # ← 销毁的是"引擎/连接池"

    # 2) 用异步引擎跑业务代码；NullPool 保证连接不复用（避免跨事件循环）
    async_engine = create_async_engine(
        f"sqlite+aiosqlite:///{db_url}", poolclass=NullPool
    )
    TestSession = async_sessionmaker(async_engine, expire_on_commit=False)
    async def override_get_db():
        async with TestSession() as session:
            yield session

    # 3) 依赖覆盖：get_current_user 内部依赖 get_db，会一起被替换（偷换数据库依赖 → 发完请求后清理）
    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as c:
        yield c  # ← 测试用例从这里开始跑
                 #（把 client 交给测试函数）
    app.dependency_overrides.clear()  # ← 用例跑完后执行（teardown）

"""
用例开始
  ├─ 同步引擎建表 → test.db
  ├─ 建 async_engine（NullPool）
  ├─ 定义 override_get_db
  ├─ app.dependency_overrides[get_db] = override_get_db   ← 偷换
  ├─ with TestClient(app) as c                            ← 启动 app
  └─ yield c ────────────────────────────┐
                                          ↓
                          测试函数发请求：client.post("/register")
                          接口里的 Depends(get_db) → override_get_db → test.db ✅
                                          ↓
用例结束 ─────────────────────────────────┘
  ├─ with 块结束 → 关 TestClient（执行 lifespan shutdown）
  ├─ app.dependency_overrides.clear()     ← 还原，不留痕迹
  └─ pytest 删 tmp_path → test.db 消失
"""