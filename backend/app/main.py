from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .errors import register_exception_handlers
from .routers import auth, entries
from .settings import settings

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=settings.app_description,
)
register_exception_handlers(app) # 注册全局错误处理器

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,   # 具体源，不能用 "*" 配 credentials
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    max_age=600,
)

app.include_router(auth.router)
app.include_router(entries.router)

@app.get("/health", tags=["meta"])
def health() -> dict[str, str]:
    return {"status": "ok", "day": "16"}
