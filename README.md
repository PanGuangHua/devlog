# 📓 DevLog · 开发日志

> 面向个人开发者的「开发日报 / 知识卡片」应用 —— 每天用 Markdown 记一条开发日志，打标签，随时检索回看。

把散落在聊天记录、终端历史、临时笔记里的坑、命令、结论，沉淀成 **可搜索、可打标签的结构化卡片** 。

![status](https://img.shields.io/badge/status-in%20progress-yellow)
![license](https://img.shields.io/badge/license-MIT-blue)

---

## 📖 目录

- [项目背景](#-项目背景)
- [功能清单](#-功能清单)
- [非功能需求](#-非功能需求)
- [技术栈](#-技术栈)
- [项目结构](#-项目结构)
- [快速开始](#-快速开始)
- [API 设计](#-api-设计)
- [工程化细节](#-工程化细节)
- [踩过的坑](#-踩过的坑)
- [路线图](#-路线图)

---

## 🎯 项目背景

| 项 | 内容 |
| --- | --- |
|  **一句话定位**  | DevLog 是面向个人开发者的「开发日报 / 知识卡片」应用 |
|  **目标用户**  | 有记录习惯的个人开发者 |
|  **解决什么问题**  | 开发中的坑、命令、结论散落在聊天记录里 → DevLog 让它们变成可搜索、可打标签的结构化卡片 |
|  **个人痛点**  | 经常在群里翻半天找不到"那个命令怎么写来着"，于是决定自己做一个 |
|  **核心价值**  | Markdown 格式天然适配 AI 时代（可被 LLM 直接读取、喂给 RAG），比富文本更有生命力 |

---

## ✅ 功能清单

| 编号 | 功能 | 优先级 | 状态 | 说明 |
| --- | --- | --- | --- | --- |
| F1 | 注册 / 登录（JWT） | P0 | ✅ 已完成 | 邮箱 + 密码，bcrypt 加盐，token 存 localStorage |
| F2 | 条目 CRUD | P0 | ✅ 已完成 | 标题 + Markdown 正文 + 标签数组 + 心情 |
| F3 | Markdown 渲染 | P0 | ✅ 已完成 | GFM（表格 / 任务列表）+ 代码高亮 + sanitize |
| F4 | 列表分页 | P1 | ✅ 已完成 | 后端 skip / limit + total，前端页码组件 |
| F5 | 标签筛选 | P1 | ✅ 已完成 | 点标签只看含该标签条目，可与分页叠加 |
| F6 | 三态 UI | P1 | ✅ 已完成 | loading 骨架 / empty 虚线框 / error 重试 |
| F7 | 路由守卫 | P0 | ✅ 已完成 | 未登录访问受保护页跳 `/login` |
| F8 | 接口测试 | P1 | ✅ 已完成 | pytest 覆盖注册 / 登录 / 鉴权 / CRUD |
| F9 | 部署上线 | P0 | 🚧 进行中 | 后端 Docker 编排已完成，前端部署待接入 |
| F10 | 错误结构约定 | P2 | ✅ 已完成 | 失败 `{ code, message, data }`，成功裸数据 |
| F11 | 移动端基本可用 | P2 | ✅ 已完成 | Tailwind 响应式，`sm:` 断点双列布局 |
| F12 | 统计卡片 | P3 | ⬜ 未开始 | 总条数 / 本周条数（仅展示，不做图表） |

---


---

## 📐 非功能需求

| 类别 | 目标 | 怎么验收 |
| --- | --- | --- |
|  **性能**  | 本地接口平均响应 < 50ms；列表首屏 < 1s | 压测脚本 + Network 面板看耗时 |
|  **安全**  | bcrypt 哈希、JWT 鉴权、Markdown 防 XSS、CORS 白名单、密钥只走 `.env` | 注册登录自测 + XSS 注入实验 |
|  **成本**  | 全程 0 元：Vercel 免费档 + 云服务器新用户优惠 + SQLite 无 License | 不引入付费 SaaS；账单核对为 0 |

---

## 🛠 技术栈

### 前端

| 技术 | 用途 |
| --- | --- |
| React 18 + TypeScript | 函数组件 + Hooks，全链路类型 |
| Vite | 构建与开发服务器，proxy 转发后端 |
| React Router v6 | 路由与守卫 |
| Zustand | 轻量状态管理（auth / tasks） |
| Tailwind CSS | 原子化样式，深色玻璃拟态主题 |
| axios | 拦截器封装，统一拆包与错误处理 |
| react-markdown + remark-gfm | GFM 渲染（表格 / 任务列表） |
| rehype-highlight + rehype-sanitize | 代码高亮 + 防 XSS |

### 后端

| 技术 | 用途 |
| --- | --- |
| FastAPI | 异步 Web 框架，自动 OpenAPI 文档 |
| SQLAlchemy 2.0 | ORM，`Mapped` 类型注解 |
| Alembic | 数据库迁移 |
| SQLite | 零配置本地存储 |
| Pydantic v2 | 请求 / 响应模型校验 |
| passlib + bcrypt | 密码哈希 |
| python-jose | JWT 签发与校验 |
| pytest | 接口测试 |

### 工程化

- Docker + docker-compose 后端容器编排
- 启动自动迁移（`entrypoint.sh` → `alembic upgrade head` → uvicorn）
- 统一错误结构、环境变量配置
- Vite proxy 解决开发跨域，生产由 Nginx / 网关代理

---

## 📁 项目结构

```text
task-app/
├── frontend/
│   ├── src/
│   │   ├── api/                 # http.ts（拦截器拆包）/ entries.ts / auth.ts
│   │   ├── components/          # EntryForm / Select / TagFilter / Pagination / MarkdownView
│   │   ├── pages/               # EntryListPage / EntryDetailPage / EntryEditPage / ...
│   │   ├── store/               # Zustand：auth / tasks
│   │   ├── types/               # 全局类型定义
│   │   ├── App.tsx              # 路由表 + 守卫
│   │   └── main.tsx             # 入口
│   ├── vite.config.ts           # proxy /api → :8000
│   ├── tailwind.config.js
│   └── package.json
│
└── backend/
    ├── app/
    │   ├── api/                 # 路由层：entries / auth
    │   ├── models/              # SQLAlchemy 模型
    │   ├── schemas/             # Pydantic 模型
    │   ├── core/                # 配置 / 安全（JWT、bcrypt）
    │   ├── db/                  # session 与依赖注入
    │   └── main.py              # FastAPI 实例
    ├── alembic/                 # 迁移脚本
    ├── tests/                   # pytest 接口测试
    ├── Dockerfile
    ├── docker-compose.yml
    ├── entrypoint.sh            # 启动自动迁移
    ├── requirements.txt
    └── .env.example
```

## 🚀 快速开始

### 环境要求

- Node.js ≥ 18
- Python ≥ 3.11
- （可选）Docker Desktop

### 1. 后端

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

- 服务：`http://localhost:8000`
- 文档：`http://localhost:8000/docs`

### 2. 前端

```bash
cd frontend
npm install
npm run dev
```

- 服务：`http://localhost:5173`
- Vite proxy 已配置，`/api/*` 自动转发到 `:8000`，无需处理跨域

### 3. Docker 部署（后端）

```bash
cd backend
docker compose up -d --build
```

容器启动执行 `entrypoint.sh`：等待数据库就绪 → `alembic upgrade head` → 启动 uvicorn。 **无需手动迁移。** 

### 4. 运行接口测试

```bash
cd backend
pytest -v
```

---

## 🔌 API 设计

### 错误结构约定

 **成功**  —— 直接返回裸数据：

```json
{
  "id": 1,
  "title": "Docker 快速入门",
  "content": "# Docker\n...",
  "tags": ["docker"],
  "mood": "great",
  "created_at": "2026-12-03T10:00:00"
}
```

 **失败**  —— 统一包装：

```json
{
  "code": 1001,
  "message": "标题不能为空",
  "data": null
}
```

前端 axios 响应拦截器统一拆包：`code !== 0` 直接 `reject(new Error(message))`，业务层只面对「成功数据」或「标准 Error」， **无需关心后端用 code 还是 HTTP 状态码报错** 。

### 端点列表

| 方法   | 路径                 | 说明                 | 鉴权 |
| ------ | -------------------- | -------------------- | ---- |
| POST   | `/api/auth/register` | 注册（邮箱 + 密码）  | ❌    |
| POST   | `/api/auth/login`    | 登录，返回 JWT       | ❌    |
| GET    | `/api/entries`       | 分页 + 标签筛选      | ✅    |
| GET    | `/api/entries/tags`  | 全量标签（筛选栏用） | ✅    |
| GET    | `/api/entries/{id}`  | 条目详情             | ✅    |
| POST   | `/api/entries`       | 新建条目             | ✅    |
| PATCH  | `/api/entries/{id}`  | 更新条目（部分字段） | ✅    |
| DELETE | `/api/entries/{id}`  | 删除条目             | ✅    |

### 请求示例

```bash
# 登录获取 token
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"me@example.com","password":"123456"}'

# 带 token 创建条目
curl -X POST http://localhost:8000/api/entries \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Docker 快速入门","content":"# Docker","tags":["docker"],"mood":"great"}'
```



---

## 🔧 工程化细节

### 1. axios 拦截器「拆包 + 类型下沉」

响应拦截器把 `AxiosResponse` 外壳拆掉，直接返回 data，`code` 校验前移：

```ts
instance.interceptors.response.use(
  res => {
    const body = res.data
    if (body && typeof body === 'object' && 'code' in body) {
      if (body.code !== 0) return Promise.reject(new Error(body.message))
      return body.data
    }
    return body
  },
  err => { /* 401：清 token + 跳登录（避免登录页死循环） */ },
)
```

对外封装成 `http.get<T>() => Promise<T>`， **业务层拿到真实类型，无需 `as` 断言** 。

### 2. 请求竞态保护

```ts
useEffect(() => {
  let alive = true
  getEntry(id).then(e => { if (alive) setEntry(e) })
  return () => { alive = false }
}, [id])
```

### 3. 自定义下拉组件

原生 `<select>` 弹层由系统渲染，深色主题下与页面割裂。`components/Select.tsx` 用 `button + ul` 自实现，支持点击外部关闭、`Esc` 关闭、`role="listbox"` 无障碍属性。

### 4. 前后端类型贯通

请求 / 响应类型集中在 `frontend/src/types`，与后端 Pydantic schema 一一对应。改后端字段先改类型，前端立刻编译报错。

### 5. 三态 UI 统一模式

```ts
const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading')
```

骨架屏 → 错误重试 → 正常内容，空数据单独走 `empty` 虚线框。

---

## 🗺 路线图

- [x] F1–F8、F10、F11
- [ ] F9 前端部署接入（Vercel）+ Nginx 反代
- [ ] F12 统计卡片
- [ ] 全文检索（SQLite FTS5）
- [ ] refresh token + 邮件验证
- [ ] 图片上传

