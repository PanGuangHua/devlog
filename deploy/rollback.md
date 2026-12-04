# 回滚手册（Rollback Guide）

> 用途：新版本上线后发现严重 bug，需要快速退回上一版时按本文执行。
> 适用项目：devlog（FastAPI + SQLAlchemy + Alembic + SQLite + Docker Compose + Nginx）

---

## 一、回滚前必读

### 1. 回滚涉及三样东西，只有一样会跟着回滚

| 对象 | 位置 | git reset 时会不会回滚 |
|---|---|---|
| 代码 | Git 仓库 | ✅ 会回滚 |
| 镜像 / 容器 | Docker | ✅ 重建后回到旧版 |
|  **数据（数据库）**  |  **Docker 卷 `devlog_data` → 容器 `/data/devlog.db`**  | ❌  **不会回滚**  |

 **核心结论一句话：代码回滚了，数据卷不会跟着回滚。** 

原因：数据存在 Docker 卷里，与 Git 仓库完全独立。`git reset` 只动代码文件，
`docker compose up -d --build` 只重建镜像和容器，不会删除或回退卷里的数据。

### 2. 什么情况下数据会“不兼容”旧代码

- 新版本跑过 `alembic upgrade`（改过表结构，比如加了字段、建了表）；
- 回滚代码后，启动时会再执行旧版本的迁移；
- 但库里的结构已经是“新版”的了 → 旧代码可能不认新字段，或迁移冲突。

 **所以：如果这次上线动过数据库迁移，回滚时必须一并处理数据。** 

---

## 二、标准回滚步骤

### 第 0 步：先备份当前数据库（强烈建议）

```bash
docker compose exec api sh -c \
  "sqlite3 /data/devlog.db \".backup '/data/devlog-before-rollback.db'\""
```

确认备份文件存在：

```bash
docker compose exec api ls -lh /data/
```

> 没有装 sqlite3 的话，先 `docker compose exec api apt install -y sqlite3`，
> 或改用 Dockerfile 里已装的工具。备份命令必须在容器内执行，因为
> `/data` 是卷挂载点，宿主机的路径在 `/var/lib/docker/volumes/...`，不要直接 cp。

### 第 1 步：确认当前代码状态

```bash
cd ~/devlog
git status          # 确认工作区干净
git log --oneline -5 # 看最近几个 commit
```

 **如果有未提交改动** ，先处理掉，否则 `reset --hard` 会直接丢弃：

```bash
git stash           # 暂存起来
# 或先提交 git add . && git commit -m "wip"
```

### 第 2 步：代码回退

 **方式 A：退回上一个版本（最简单）** 

```bash
git reset --hard HEAD~1
```

- `HEAD~1` = 退回 1 个版本（`~2` 退 2 个，以此类推）。
- ⚠️ `--hard` 会丢弃当前所有未提交改动，不可恢复。

 **方式 B：退回指定版本（更稳，推荐长期使用）** 

```bash
git tag                     # 查看已有版本标签
git reset --hard v1.0.0     # 退回到指定的 tag 版本
```

> 建议每次上线前打 tag（`git tag v1.0.1 && git push --tags`），
> 回滚时按 tag 退，避免 `HEAD~1` 数错层数。

### 第 3 步：重新构建并启动

```bash
docker compose up -d --build
```

`--build` 会强制重新构建镜像；容器起来时 `command` 里会执行
`alembic upgrade head`，这点要注意（见下方“数据兼容性处理”）。

### 第 4 步：验证服务

```bash
docker compose ps                         # 容器状态是否 healthy/running
docker compose logs --tail=50 api         # 看有没有启动报错
curl -i http://127.0.0.1/health           # 健康检查
curl -i http://127.0.0.1/api/tasks        # 核心接口
```

浏览器打开页面，确认前端、接口、登录都正常。

---


## 三、数据兼容性处理（重要）

> 判断依据： **这次新版本是否执行过 alembic 迁移？** 

### 情况 A：新版没动数据库（只改代码 / 前端 / 配置）

-  **无需处理数据** ，按第二部分走完即可，卷里数据原样保留。

### 情况 B：新版动过数据库迁移

回滚代码后，数据库结构仍停留在新版，需要二选一处理：

 **方案 1：执行回退迁移（推荐，前提是迁移写得好）** 

```bash
docker compose exec api alembic downgrade -1
```

- 退一级迁移（`-2` 退两级）。
- 要求每个 `upgrade` 都写了正确的 `downgrade`，否则会报错。

 **方案 2：用备份恢复数据库（最稳）** 

```bash
# 停服务，避免写入
docker compose stop api

# 用备份覆盖当前库（在容器内，路径是卷里的 /data）
docker compose run --rm api sh -c \
  "cp /data/devlog-before-rollback.db /data/devlog.db"

# 重新启动
docker compose up -d
```

> 注意：直接覆盖会把“回滚之后新产生的数据”也一起丢掉，
> 所以只能回到“备份那一刻”的数据状态。



---



## 四、常见问题

 **Q1：`git reset --hard` 之后代码丢了怎么办？** 
用 `git reflog` 找回：

```bash
git reflog            # 找到 reset 之前的 commit hash
git reset --hard <hash>
```

 **Q2：容器起来了但接口 500？** 
大概率是数据结构和代码不一致（见第三部分）。先看日志：

```bash
docker compose logs -f api
```

 **Q3：数据库文件在哪？** 
容器内：`/data/devlog.db`（卷挂载点）。
宿主机：`/var/lib/docker/volumes/deploy_devlog_data/_data/devlog.db`（不要直接改）。

 **Q4：镜像构建失败回不去怎么办？** 
先确认 Git 回退成功（`git log --oneline -1`），再单独重建：

```bash
docker compose build api --no-cache
docker compose up -d
```



---



## 五、预防措施（比回滚更重要）

1.  **上线前打 tag** ：`git tag v1.0.x && git push --tags`
2.  **上线前备份数据库** （见第 0 步）
3.  **迁移必须写 downgrade** ，别只写 upgrade
4.  **挂载/卷不要随便 `docker volume rm`** ，那是直接删数据
5.  **服务器打快照** ：大改动前在阿里云控制台打快照，能整机回滚
