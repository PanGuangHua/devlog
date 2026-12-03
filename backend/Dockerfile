FROM python:3.12.10-slim

# PYTHONDONTWRITEBYTECODE：不生成 .pyc
# PYTHONUNBUFFERED：日志立刻输出，不然 docker logs 看不到实时内容
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

# 容器工作根改成 /srv，避免和项目里的 app/ 包重名
WORKDIR /srv

# 先只拷依赖清单 → 依赖层可缓存
COPY requirements.txt .
RUN pip install -r requirements.txt \
    -i https://pypi.tuna.tsinghua.edu.cn/simple

# 拷贝 entrypoint.sh
COPY entrypoint.sh .
RUN chmod +x entrypoint.sh

# root身份复制拷贝代码 → 改代码只重建这一层
COPY app ./app
COPY alembic.ini .
COPY alembic ./alembic

# 建用户 \ 建 /data（root 拥有） \ 把 /srv 和 /data 都交给 appuser
RUN useradd -m appuser \
    && mkdir -p /data \
    && chown -R appuser:appuser /srv /data

# 切换到普通用户
USER appuser

EXPOSE 8000
# 以 appuser 身份启动应用
# CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
# docker run 一键启动，迁移自动跑、表自动建、服务自动起。
CMD ["./entrypoint.sh"]
