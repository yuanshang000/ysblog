# 源殇博客（yuanshang-blog）

> **重构声明**：源殇博客是参考 Gitee 项目 [mogu_blog_v2](https://gitee.com/moxi159753/mogu_blog_v2)（原项目作者：陌溪）进行的重构版本。原项目是一个基于 Spring Cloud + Vue 的微服务博客系统；本项目参考其网站主题、页面结构与功能，使用 **Next.js + Prisma + PostgreSQL** 重新实现，使其可以直接部署在 **Vercel**。原项目版权归原作者所有，感谢原项目的开源分享。

原版依赖 MySQL、Redis、Elasticsearch、RabbitMQ、MinIO、Nacos 等一整套服务，无法运行在 Vercel 的 Serverless 环境里。源殇博客保留原版的前台主题、页面布局和核心功能，并增加了适配 Vercel 的现代实现。

## 主要特性

### 前台
- 首页：轮播推荐（一级）、右侧推荐（二级）、最新文章、标签云、关注我们、特别推荐（三级）、推荐文章（四级）、点击排行、友情链接
- 文章：详情、文章目录、Markdown / HTML 自动识别与渲染、代码高亮、阅读计数、相关文章
- 分类、标签、归档（按月）、时间轴、专题、学习教程、生活随笔
- 搜索：标题 / 简介关键字搜索、分类筛选、标签筛选、作者筛选
- 个人站点模式：访客只能浏览、搜索；关闭访客注册/登录、评论和点赞，只有管理员可以登录后台编辑内容
- 关于我
- 响应式布局：桌面端与手机端自适应（移动端汉堡菜单、折叠导航、文章卡片纵向排列、目录自适应等）
- SEO：动态 metadata、`sitemap.xml`、`robots.txt`、`rss.xml`

### 后台
- 管理员登录（JWT + HttpOnly Cookie + bcrypt）
- 仪表盘统计
- 文章 CRUD（草稿 / 发布、推荐等级、分类、标签、封面、Markdown/HTML 正文）
- 分类 / 标签 / 友链 / 专题 / 导航管理
- 站点设置（站点名称、标题、SEO、Logo、联系方式等）
- 关于我配置、修改管理员密码
- 图片上传：支持 Vercel Blob，或直接填写外部图片 URL

### 兼容性
- 尽量保持与原版 Web 接口路径和返回格式一致：`{ "code": "success" | "error", "data": ... }`
- 提供 `npm run import:mysql` 从原版 mogu_blog_v2 的 MySQL 数据库导入内容

## 技术栈

| 层 | 原版 mogu_blog_v2 | 源殇博客（重构版） |
| --- | --- | --- |
| 前台 | Vue 2 + Element UI | Next.js 16（App Router）+ 原主题 CSS |
| 后台 | Vue 2 + Element UI | Next.js 后台页面（同一仓库） |
| 接口 | Spring Cloud 微服务 | Next.js Route Handlers（Serverless） |
| 数据库 | MySQL + MyBatis-Plus | PostgreSQL + Prisma 6 |
| 缓存 / 搜索 | Redis / Elasticsearch / Solr | PostgreSQL 查询（SQL 搜索） |
| 消息队列 | RabbitMQ | 无（同步写入） |
| 文件存储 | 本地 / 七牛云 / MinIO | Vercel Blob 或外部图片 URL |
| 认证 | Spring Security + JWT | jose JWT + HttpOnly Cookie + bcrypt |

## 目录结构

```text
mogu-vercel/
├─ prisma/
│  ├─ schema.prisma          # PostgreSQL 数据模型（列名与原表对齐）
│  └─ seed.ts                # 示例文章、分类、标签、配置、管理员
├─ public/
│  ├─ logo.svg               # 源殇博客 Logo
│  └─ static/
│     ├─ index.css / ckeditor.css / iconfont / images  # 复用原主题资源
│     └─ covers/             # 本地生成的 SVG 封面图
├─ scripts/
│  ├─ import-from-mysql.mjs  # 从原版 mogu_blog_v2 的 MySQL 导入数据
│  └─ gen-covers.mjs         # 生成示例封面
├─ src/
│  ├─ app/
│  │  ├─ (site)/             # 前台页面（只读浏览）
│  │  ├─ admin/              # 后台页面
│  │  ├─ api/                # 接口（兼容原版路径 + 后台 CRUD）
│  │  ├─ sitemap.ts / robots.ts / rss.xml/
│  ├─ components/            # 前台与后台组件
│  └─ lib/                   # db / auth / queries / date / content / user 等
├─ vercel.json
├─ docker-compose.yml        # 本地 PostgreSQL
└─ .env.example
```

## 快速预览（无需安装 PostgreSQL）

如果本机没有 PostgreSQL / Docker，可以用项目内置的 **PGlite**（WASM 版 PostgreSQL）快速跑起来：

```bash
# 终端 A：启动本地 PGlite 数据库（127.0.0.1:5432）
npm run db:local

# 终端 B：初始化并启动站点
cp .env.pglite.example .env
npm run db:push
npm run db:seed
npm run dev
```

打开 <http://localhost:3000> 即可。

> PGlite 仅用于本地预览，数据保存在项目下的 `.pglite-data` 目录。`DATABASE_URL` 必须带 `pgbouncer=true&connection_limit=1`，否则 Prisma 的预处理语句会在 PGlite 单连接模型下冲突。正式部署请使用 Vercel Postgres / Neon / Supabase。

## 本地运行

### 1. 安装依赖

```bash
npm install
```

### 2. 准备环境变量

```bash
cp .env.example .env
```

修改 `.env`：

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/yuanshang?schema=public"
AUTH_SECRET="请替换为随机长字符串"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

生成随机密钥：

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 3. 启动本地 PostgreSQL

有 Docker 时：

```bash
docker compose up -d
```

也可以直接使用云数据库（Vercel Postgres / Neon / Supabase），把连接串填入 `DATABASE_URL`。

### 4. 初始化数据库与示例数据

```bash
npm run db:push
npm run db:seed
```

> `db:seed` 可重复执行用于恢复示例内容，会覆盖示例文章、分类、标签、站点设置等，但不会覆盖已存在管理员的密码与个人资料。正式使用后如已自定义站点内容，请避免再次执行。

### 5. 启动开发服务器

```bash
npm run dev
```


- 前台：<http://localhost:3000>
- 后台：<http://localhost:3000/admin/login>
- 后台初始账号：`admin` / `admin123`（登录后请在「站点设置 → 修改密码」中修改）

## 部署到 Vercel

### 方式一：Git 仓库（推荐）

1. 把项目目录推送到 GitHub / GitLab / Bitbucket。**Vercel 原生不支持直接导入 Gitee**，如果代码在 Gitee，请先镜像到 GitHub。
2. 打开 <https://vercel.com/new>，导入该仓库。Framework Preset 会自动识别为 Next.js，构建命令使用 `vercel.json` 中的 `prisma generate && next build`。
3. 在项目的 **Storage** 中创建一个 Postgres 数据库（Vercel Postgres / Neon 市场集成），连接串会自动注入为 `DATABASE_URL`；也可以使用自己的 Neon / Supabase 数据库，在 **Settings → Environment Variables** 手动添加：
   - `DATABASE_URL`：PostgreSQL 连接串。Serverless 建议使用连接池地址，例如 `...?sslmode=require&pgbouncer=true&connection_limit=1`
   - `AUTH_SECRET`：随机长字符串（必须设置，不要使用默认值）
   - `NEXT_PUBLIC_SITE_URL`：正式域名，如 `https://your-blog.vercel.app`
   - 可选 `BLOB_READ_WRITE_TOKEN`：在 Storage → Blob 创建 Store 后自动注入，用于后台上传图片
   - 可选 `SITE_TIMEZONE` / `SITE_UTC_OFFSET_MINUTES`：默认 `Asia/Shanghai` / `480`
4. 点击 **Deploy**。
5. 首次部署完成后，在**本地**把生产库初始化（需要先安装 Vercel CLI 并 `vercel link`）：

```bash
npx vercel env pull .env   # 拉取生产环境变量（覆盖本地 .env，注意备份）
npm run db:push            # 同步表结构到生产库
npm run db:seed            # 写入管理员、站点配置和示例文章
```

> 如果不想覆盖本地 `.env`，可以 `npx vercel env pull .env.production`，然后手动把 `.env.production` 里的 `DATABASE_URL` 复制到 `.env` 再执行上面两条命令。

6. 重新部署或直接访问：
   - 前台：`https://你的域名/`
   - 后台：`https://你的域名/admin/login`
   - 登录 `admin / admin123` 后立即修改密码。

### 方式二：Vercel CLI（不依赖 Git）

```bash
npm i -g vercel
vercel login
vercel                # 首次部署，按提示关联项目
vercel env add DATABASE_URL
vercel env add AUTH_SECRET
vercel env add NEXT_PUBLIC_SITE_URL
vercel --prod
```

然后同样执行上面的 `db:push` 和 `db:seed`。

## 品牌与站点配置

- 站点名称、标题、SEO 关键词、Logo、联系方式等均可在后台「站点设置 → 站点信息」中修改。
- 默认站点名称为「源殇博客」，默认 Logo 为 `public/logo.svg`。
- 页脚和「关于我」页面默认展示重构声明与原作者链接。
- 如需替换 Logo，可在后台填写新的图片地址，或将文件放到 `public/` 下后填写路径。

## 从原版 mogu_blog_v2 迁移数据

如果你已经有原版蘑菇博客的 MySQL 数据，可以导入标题、正文、分类、标签、友链、导航、专题与站点配置：

```bash
MYSQL_URL="mysql://root:password@127.0.0.1:3306/mogu_blog" \
DATABASE_URL="postgresql://user:pass@host:5432/yuanshang?sslmode=require" \
npm run import:mysql
```

说明：

- 按 `uid` upsert，重复执行不会产生重复数据。
- 图片通过原库 `t_file` 表的 `minio_url / qi_niu_url / pic_url` 解析为 URL。
- 旧管理员密码（原版通常为 MD5）不会导入；请使用 `seed` 生成的 `admin / admin123` 登录后修改密码。
- 原版 `t_blog.content` 是 CKEditor HTML，本系统会自动识别富文本或 Markdown 并做 XSS 过滤。

## 接口兼容说明

以下原版接口路径保持可用，返回格式仍为 `{ "code": "success" | "error", "data": ... }`：

- `/api/index/getBlogByLevel`、`getNewBlog`、`getHotBlog`、`getHotTag`、`getLink`、`addLinkCount`、`getWebConfig`、`getWebNavbar`、`recorderVisitPage`
- `/api/content/getBlogByUid`、`getSameBlogByTagUid`、`getSameBlogByBlogUid`、`praiseBlogByUid`、`getBlogPraiseCountByUid`
- `/api/classify/getBlogSortList`、`getArticleByBlogSortUid`
- `/api/tag/getTagList`、`getArticleByTagUid`
- `/api/sort/getSortList`、`getArticleByMonth`
- `/api/search/sqlSearchBlog`、`searchBlogByTag`、`searchBlogBySort`、`searchBlogByAuthor`、`getSearchModel`
- `/api/about/getMe`、`getContact`

后台接口统一在 `/api/admin/*`，需要管理员 Cookie 登录。

## 与原版的差异 / 限制

- 不依赖 Redis、Elasticsearch、RabbitMQ、Nacos、Zipkin；搜索改为数据库查询。
- 本站为个人站点：只保留管理员后台登录，不提供访客注册/登录、评论和点赞；访客只能浏览内容。
- 原版用户投稿、问答、资源 / 视频、反馈等非博客核心模块未迁移。
- 图片上传依赖 Vercel Blob；未配置 Blob 时可在后台直接填写外部图片 URL。
- 时间显示统一按站点时区（默认 `Asia/Shanghai`）格式化。
- Vercel 单个 Serverless 请求有执行时长限制，请避免在接口里做超大批量导入；导入脚本在本地执行。

## 常用脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 本地开发 |
| `npm run build` | 生产构建（含 `prisma generate`） |
| `npm run start` | 启动生产构建 |
| `npm run db:push` | 将 schema 同步到数据库 |
| `npm run db:seed` | 写入示例数据与管理员 |
| `npm run db:studio` | 打开 Prisma Studio |
| `npm run import:mysql` | 从原版 MySQL 导入内容 |
| `node scripts/gen-covers.mjs` | 重新生成示例 SVG 封面 |

## 安全建议

1. 务必设置强随机的 `AUTH_SECRET`，不要使用默认值。
2. 首次登录后台后修改管理员密码。
3. 生产数据库使用 SSL 连接；不要把 `.env` 提交到仓库。
4. 本站已关闭公开评论与注册；仅管理员账号可访问 `/admin` 与 `/api/admin`。
5. 如果站点不需要后台，可在 Vercel 防火墙或中间件中限制 `/admin` 与 `/api/admin` 的访问来源。
