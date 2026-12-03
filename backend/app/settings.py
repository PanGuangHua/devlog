""" FastAPI 项目里的配置中心 
    把 app_name、数据库地址、JWT 密钥、跨域白名单这些 散落在各处的配置 ，统一放进一个 Settings 类；
    它还会 优先从 .env 文件读取真值 ，代码里写的只是默认值。
    全项目统一 from .settings import settings 就能拿到配置
    典型的 12-Factor App 做法 ：配置和代码分离，环境不同只换 .env，代码不动。

    BaseSettings 的特点：
        字段定义好后，它会 自动去环境变量和 .env 文件里找同名变量覆盖默认值 。这是和普通 BaseModel 最大的区别。
        pydantic-settings 的字段名**大小写不敏感**，`JWT_SECRET` 会自动映射到 `jwt_secret`
"""
from pydantic_settings import BaseSettings, SettingsConfigDict

from .config import DATABASE_URL

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",   # 指定去读项目根目录的 .env 文件
        env_file_encoding="utf-8",  # 用 utf-8 编码读，防止中文乱码
        extra="ignore"  # .env 里有多余的、类里没定义的变量时 忽略不报错
    )

    app_name: str = "DevLog API"
    app_version: str = "0.3.0"
    app_description: str = "开发者日报应用后端-Token版"
    database_url: str = DATABASE_URL
    jwt_secret: str = "dev-only-secret-change-me"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    cors_origins: str = "http://localhost:5173"

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",")]

settings = Settings()