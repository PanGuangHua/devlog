### Day16 · FastAPI 核心机制
- 今天做成的事：devlog 后端骨架，4 个接口 + /docs 全绿 + 依赖覆盖验证通过
- 最大认知变化：@Autowired 是「容器给你」，Depends 是「你点名要」；后者改一个 dict 就能换数据源，不用 Mock 框架
- 卡住的点：__________（如 response_model 报 Field required）
- 怎么解决的：__________
- 明天要补的：Day17 把 MemoryDB 换成 SQLAlchemy Session，get_db 签名不变
- 一句面试话术：FastAPI 的依赖注入是函数级的，支持 yield 做资源清理，并可用 dependency_overrides 在测试中替换，这是它比 Flask 更适合工程化的原因之一

### Day17 · 数据库层
- 今天做成的事：Entry 落库 SQLite，alembic 首版迁移，PATCH/DELETE 补齐
- 最大认知变化：Session 不是连接，是工作单元 + 一级缓存；add 不发 SQL，commit 才发
- 卡住的点：__________（如 autogenerate 生成空脚本）
- 怎么解决的：__________
- 亲手撞的墙：SQLite 不支持 ALTER，batch_alter_table 是「建新表-拷数据-改名」
- 明天要补的：Day18 把 get_current_user 换成真 JWT 解析，加注册/登录
- 一句面试话术：alembic 的 autogenerate 本质是对比 metadata 与库结构的差异，SQLite 场景必须开 render_as_batch，否则改列会直接语法错误

### Day18 · 认证与中间件
- 今天做成的事：注册/登录/me 跑通，前端拦截器自动带 token + 401 跳转
- 最大认知变化：JWT 的 payload 是明文，安全边界只有「签名防篡改」，所以绝不放敏感信息
- 卡住的点：__________（如 passlib/bcrypt 版本冲突、CORS 预检失败）
- 怎么解决的：__________
- 和 Spring 的对照：OAuth2PasswordBearer 等价于自定义的 BearerTokenAuthenticationFilter，但 FastAPI 是按接口声明，不是全局链
- 明天要补的：Day19 全量改 async，接 Vite proxy，统一错误结构
- 一句面试话术：bcrypt 的安全性来自「随机盐 + 可调慢哈希」，成本因子 12 意味着单次验证约 250ms，把离线爆破的成本抬高了几个数量级

### Day19 · async 与联调
- 今天做成的事：全量 async + aiosqlite，统一错误结构，Vite proxy 打通
- 最震撼的数字：async 路由里一个 time.sleep，10 并发从 1s 变成 10s
- 最大认知变化：async 不是「更快」，是「遇到 await 时能让出」；没有 await 的 async 比 def 更糟
- 卡住的点：__________（如 MissingGreenlet）
- 怎么解决的：__________
- 明天要做的：pytest 三个接口测试 + Docker 打包
- 一句面试话术：FastAPI 把 def 路由放线程池、async 路由放事件循环，所以选型标准是「依赖库是否异步」，而不是「哪个性能好」

### Day20 · 测试与 Docker
- 今天做成的事：5 个 pytest 用例全绿（1.4s），镜像 380MB，容器跑通并持久化
- 最大认知变化：测试库隔离的关键不是「用内存库」，而是「每个用例一个新文件 + 覆盖 get_db」
- 卡住的点：__________（如 Event loop is closed / WSL2 installation incomplete）
- 怎么解决的：__________
- 数字对比：改代码后 build 从 62s → 1.8s（分层缓存命中）
- 下周要做的：Day21 前端收尾，Day22 部署上线，Day23 开始 Next.js
- 一句面试话术：TestClient 直接把请求喂给 ASGI 应用，不经过网络、不起容器，所以接口测试能在 1-2 秒内跑完；配合 dependency_overrides 可以做到每个用例独立数据库

### Day21 · DevLog 前端收尾
- 今天做成的事：Markdown 渲染（GFM+高亮+sanitize）、标签筛选、skip/limit 分页、三态全绿
- 最大认知变化：sanitize 在前 highlight 在后——插件数组的顺序就是安全策略
- 卡住的点 / 怎么解决的：__________
- 项目状态：功能全部完成，后端冻结；明天部署上线
- 一句面试话术：我不用 dangerouslySetInnerHTML 拼 HTML，而是走 react-markdown 的 AST 管线，sanitize 清洗在前、highlight 在后，从数据流上杜绝 XSS

### Day22 · DevLog 上线
- 在线地址：https://devlog-xxx.vercel.app （前端）/ http://<IP>/health（后端反代）
- 今天做成的事：买服务器→SSH→换源→Docker→compose（api+nginx）→Vercel→安全检查 7 项
- 卡住的点：__________（大概率是 502 或安全组）
- 怎么解决的：__________
- 最值钱的一课：502 的排查顺序是「容器状态 → 容器日志 → 服务名解析 → 防火墙」，一层层来不猜
- 一句面试话术：我的部署是「静态前端上 CDN、API 上 Docker Compose、Nginx 做统一入口和反代」，数据库用命名卷持久化并用 sqlite3 .backup 每日在线备份