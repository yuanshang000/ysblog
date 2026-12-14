import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

// 让 `tsx prisma/seed.ts` 也能读取 .env（Node 20.12+）
try {
  (process as unknown as { loadEnvFile?: () => void }).loadEnvFile?.();
} catch {
  // ignore
}

const prisma = new PrismaClient();

/** 生成 32 位固定 uid，便于重复执行 seed 时保持幂等 */
function uid(prefix: string, n: number) {
  return (prefix + n.toString(16).padStart(32 - prefix.length, "0")).slice(0, 32);
}

const ADMIN_UID = uid("a", 1);
const WEB_CONFIG_UID = uid("w", 1);

const sortUids = [1, 2, 3, 4].map((n) => uid("s", n));
const tagUids = Array.from({ length: 12 }, (_, i) => uid("t", i + 1));
const blogUids = Array.from({ length: 25 }, (_, i) => uid("b", i + 1));
const linkUids = Array.from({ length: 30 }, (_, i) => uid("l", i + 1));
const navbarUids = Array.from({ length: 8 }, (_, i) => uid("v", i + 1));
const subjectUid = uid("j", 1);

const sorts = [
  { uid: sortUids[0], sortName: "技术分享", content: "框架、架构与工程实践", sort: 100 },
  { uid: sortUids[1], sortName: "学习笔记", content: "读书、课程与源码学习记录", sort: 90 },
  { uid: sortUids[2], sortName: "生活随笔", content: "生活、思考与碎碎念", sort: 80 },
  { uid: sortUids[3], sortName: "开源项目", content: "开源项目介绍与维护记录", sort: 70 },
];

const tags = [
  "Next.js",
  "Vercel",
  "React",
  "Prisma",
  "PostgreSQL",
  "Java",
  "Spring Boot",
  "Vue",
  "数据库",
  "前端",
  "后端",
  "随笔",
].map((content, index) => ({
  uid: tagUids[index],
  content,
  sort: 100 - index,
  clickCount: 3 + index,
}));

function contentWelcome() {
  return `# 欢迎来到源殇博客

这是参考原版 **mogu_blog_v2** 重构而来的 Vercel 版本。原项目基于 Spring Cloud + Vue，功能非常完整，但整套微服务（MySQL、Redis、Elasticsearch、RabbitMQ、MinIO 等）无法直接运行在 Vercel 的 Serverless 环境里。

因此这个版本做了三件事：

1. 保留原版前端主题与页面结构，复用 \`index.css\` 等样式资源。
2. 用 Next.js App Router 重写前台与后台，API 路由尽量保持与原接口一致的返回格式。
3. 用 Prisma + PostgreSQL 替换原来的 MySQL + MyBatis-Plus，并去掉了 Redis、ES 等强依赖。

## 为什么选择 Next.js

Next.js 与 Vercel 是同一团队的产品，部署体验最好：

- 静态资源自动走 CDN
- API Route 自动变成 Serverless Function
- 支持 ISR、动态渲染、Edge Middleware
- 一个仓库同时承载前台和后台

~~~bash
npm run dev      # 本地开发
npm run build    # 生产构建
~~~

## 已实现的功能

- 首页轮播、二级推荐、最新文章、侧边栏
- 文章详情、目录、代码高亮、阅读计数
- 分类、标签、归档、时间轴
- 个人站点模式：访客只能浏览，关闭注册/登录/评论/点赞
- 后台登录（仅管理员）、文章 CRUD、分类/标签/友链/专题/导航管理
- 站点设置、参数设置、关于我
- sitemap、robots、RSS

## 下一步

把 \`DATABASE_URL\` 指向你的 Vercel Postgres、Neon 或 Supabase 数据库，执行：

~~~bash
npm run db:push
npm run db:seed
~~~

然后就可以在后台写文章了。`;
}

function contentNextjs() {
  return `# Next.js App Router 核心概念速览

App Router 是 Next.js 13 之后的主推路由方案，核心是 **Server Components** 与 **文件系统路由**。

## 目录即路由

~~~text
src/app/
  layout.tsx          # 根布局
  page.tsx            # 首页 /
  list/page.tsx       # /list
  info/[oid]/page.tsx # /info/123
~~~

- \`layout.tsx\` 负责包裹子路由，可以嵌套。
- \`page.tsx\` 是对应路由的页面。
- \`[param]\` 是动态段，Next 15 之后 \`params\` 是 Promise，需要 \`await\`。

## Server Component 与 Client Component

默认所有组件都是 Server Component，可以直接访问数据库：

~~~tsx
export default async function Page() {
  const blogs = await prisma.blog.findMany();
  return <List blogs={blogs} />;
}
~~~

需要交互时，在文件顶部加 \`"use client"\`。客户端组件不能直接访问 Prisma，需要通过 API Route 或 Server Action。

## 数据获取与缓存

本项目大量使用 \`export const dynamic = "force-dynamic"\`，让页面在每次请求时读取最新数据。对于博客这种内容更新频率不高的场景，也可以改成 ISR：

~~~tsx
export const revalidate = 60; // 60 秒重新验证
~~~

## 小结

App Router 的心智模型是：**默认在服务端渲染，按需下沉到客户端**。这与原版 Vue SPA 的“全部在浏览器执行”完全不同，但带来的首屏性能和 SEO 收益非常明显。`;
}

function contentPrisma() {
  return `# Prisma + PostgreSQL 在 Serverless 中的最佳实践

Vercel 的 Serverless Function 是无状态的，连接池管理非常关键。

## 使用连接池

Neon、Supabase、Vercel Postgres 都提供 pooled connection string。以 Neon 为例：

~~~env
DATABASE_URL="postgres://user:pass@host/db?sslmode=require&pgbouncer=true&connection_limit=1"
~~~

- \`pgbouncer=true\` 让 Prisma 以 PgBouncer 模式工作
- \`connection_limit=1\` 避免每个实例占用过多连接

## Prisma Client 单例

在开发环境下热更新会反复创建 PrismaClient，需要挂到 globalThis：

~~~ts
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
~~~

## 迁移与种子数据

~~~bash
npx prisma db push      # 本地快速同步
npx prisma migrate dev  # 生成迁移文件（推荐生产）
npm run db:seed         # 写入示例数据
~~~

在 Vercel 上，构建阶段可以执行 \`prisma generate\`，但不要自动执行 \`db push\`，数据库结构变更应该在本地或 CI 中完成。

## 查询性能

- 列表页只 select 需要的字段，避免把正文 longtext 一起查出来
- 为 \`status + is_publish + create_time\` 建联合索引
- 标签、分类等高频查询字段单独建索引

Prisma 6 支持 \`omit\`，可以很方便地排除大字段：

~~~ts
const blogs = await prisma.blog.findMany({
  omit: { content: true },
  take: 10,
});
~~~`;
}

function contentMigration() {
  return `# 从 Spring Cloud 到 Vercel：源殇博客重构记录

原版 mogu_blog_v2 是一个典型的 Java 微服务项目：

- \`mogu_gateway\`：网关
- \`mogu_admin\` / \`mogu_web\`：后台与前台接口
- \`mogu_picture\`：图片服务
- \`mogu_search\`：Elasticsearch / Solr 搜索
- \`mogu_sms\`、\`mogu_spider\`、\`mogu_monitor\` 等

## 迁移难点

| 原依赖 | Vercel 方案 |
| --- | --- |
| MySQL + MyBatis-Plus | PostgreSQL + Prisma |
| Redis 缓存 | 直接查库 / 浏览器缓存 / ISR |
| Elasticsearch | PostgreSQL ILIKE 搜索 |
| RabbitMQ | 同步写入或 Vercel Cron |
| MinIO / 七牛云 | Vercel Blob 或外部图床 |
| Spring Security + JWT | jose + HttpOnly Cookie |

## 接口兼容层

为了降低迁移成本，新的 API Route 尽量复用了原接口路径与返回格式，例如：

~~~text
GET /api/index/getNewBlog?currentPage=1&pageSize=10
GET /api/content/getBlogByUid?uid=xxx
GET /api/index/getHotTag
~~~

返回仍然是 \`{ code: "success", data: ... }\`，因此原来的 Vue 前端只要把 \`WEB_API\` 指向新域名，理论上也能继续工作。

## 得与失

**得到**：零服务器运维、自动 HTTPS、全球 CDN、按量计费、部署即上线。

**失去**：长连接、定时任务、复杂全文检索、超大文件处理、常驻内存缓存。

对于个人博客来说，后者基本都不是刚需；如果确实需要，可以再接一个外部服务。`;
}

function contentBlob() {
  return `# 用 Vercel Blob 管理博客图片

Serverless 文件系统是只读的，不能像原版那样把图片写到本地 \`static\` 目录。Vercel 提供的对象存储方案是 **Vercel Blob**。

## 创建 Blob Store

在 Vercel 控制台进入 Storage → Blob，创建一个 Store，并把 \`BLOB_READ_WRITE_TOKEN\` 注入项目环境变量。

## 上传接口

~~~ts
import { put } from "@vercel/blob";

export async function POST(request: Request) {
  const form = await request.formData();
  const file = form.get("file") as File;
  const blob = await put(\`yuanshang/\${Date.now()}-\${file.name}\`, file, {
    access: "public",
    addRandomSuffix: true,
  });
  return Response.json({ url: blob.url });
}
~~~

后台文章编辑页已经内置了这个上传按钮。没有配置 Blob 时，也可以直接填写任意图片 URL。

## 图片展示优先级

原版系统配置里有“本地 / 七牛云 / MinIO”三种优先级。Vercel 版简化为：

1. 文章自己的 \`cover_url\`
2. 站点设置中的图片域名前缀
3. 默认占位图

## 小建议

- 上传前压缩图片，减少流量
- 文件名加随机后缀，避免覆盖
- 不要把敏感文件放到 public Blob`;
}

function contentJuc() {
  return `# Java 并发编程：JUC 核心组件总结

JUC（java.util.concurrent）是 Java 并发编程的核心工具包。

## 线程池

~~~java
ExecutorService pool = new ThreadPoolExecutor(
    4, 16, 60L, TimeUnit.SECONDS,
    new LinkedBlockingQueue<>(1000),
    Executors.defaultThreadFactory(),
    new ThreadPoolExecutor.AbortPolicy()
);
~~~

关键参数：核心线程数、最大线程数、空闲存活时间、工作队列、拒绝策略。

## 常用同步工具

- **CountDownLatch**：等待一组任务完成
- **CyclicBarrier**：一组线程互相等待到齐
- **Semaphore**：控制并发访问数量
- **Phaser**：更灵活的多阶段同步

## 并发集合

~~~java
ConcurrentHashMap<String, Integer> map = new ConcurrentHashMap<>();
CopyOnWriteArrayList<String> list = new CopyOnWriteArrayList<>();
~~~

\`ConcurrentHashMap\` 通过 CAS + synchronized 分段控制写冲突；\`CopyOnWriteArrayList\` 适合读多写少的场景。

## AQS

AbstractQueuedSynchronizer 是 ReentrantLock、Semaphore、CountDownLatch 的底层基础，核心是：

1. 一个 volatile int state
2. 一个 CLH 双向队列
3. CAS 修改 state
4. park / unpark 阻塞唤醒

理解 AQS，基本就理解了 JUC 的半壁江山。`;
}

function contentVue() {
  return `# Vue 3 响应式原理笔记

Vue 3 使用 Proxy 重写了响应式系统，相比 Vue 2 的 Object.defineProperty 有几个明显优势：

- 可以监听新增 / 删除属性
- 可以监听数组索引和 length
- 惰性代理，初始化开销更小

## 核心流程

~~~text
reactive(obj)
  -> new Proxy(obj, handler)
  -> get 时 track 收集依赖
  -> set 时 trigger 派发更新
~~~

## ref 与 reactive

- \`ref\` 适合基本类型，通过 \`.value\` 访问
- \`reactive\` 适合对象，返回 Proxy
- \`shallowRef\` / \`shallowReactive\` 只代理第一层

## 计算属性

~~~ts
const double = computed(() => count.value * 2);
~~~

computed 内部也是 effect，但带有缓存：依赖不变时不会重复计算。

## 与 React 的区别

React 强调“不可变数据 + 重新渲染”，Vue 强调“细粒度依赖追踪 + 精确更新”。两者没有绝对优劣，取决于团队习惯和业务场景。`;
}

function contentMysql() {
  return `# MySQL 索引与执行计划入门

索引是数据库性能优化中最重要的一环。

## B+ 树索引

InnoDB 使用 B+ 树作为索引结构：

- 非叶子节点只存键
- 叶子节点存数据或主键
- 叶子节点之间用链表连接，适合范围查询

## 聚簇索引与二级索引

- 主键索引即聚簇索引，叶子节点就是整行数据
- 二级索引叶子节点存主键值，需要回表

这也是为什么推荐使用自增主键：避免页分裂，减少随机 IO。

## EXPLAIN

~~~sql
EXPLAIN SELECT * FROM t_blog
WHERE status = 1 AND is_publish = '1'
ORDER BY create_time DESC
LIMIT 10;
~~~

重点关注：

- \`type\`：至少要到 range，最好 ref / const
- \`key\`：实际使用的索引
- \`rows\`：预估扫描行数
- \`Extra\`：避免 Using filesort、Using temporary

## 联合索引最左前缀

~~~sql
CREATE INDEX idx_status_publish_time
ON t_blog(status, is_publish, create_time);
~~~

查询条件必须从最左列开始连续使用，才能命中索引。

## 常见误区

1. 索引越多越好：写入会变慢，占用空间
2. 对字段做函数运算：索引失效
3. 隐式类型转换：字符串字段用数字查询可能失效
4. 以 % 开头的 LIKE：无法使用索引`;
}

function contentLife() {
  return `# 生活随笔：写作让我保持思考

最近参考原版 mogu_blog_v2 做了重构，把原来的微服务版本迁移到了 Vercel，新的站点叫源殇博客。

这个过程比想象中更有意思。不是因为技术有多难，而是因为它强迫我重新审视每一个功能：

- 这个功能真的需要吗？
- 有没有更简单的实现？
- 去掉 Redis 之后，性能还能接受吗？

## 减法比加法难

原版项目里有很多“为了学习而引入”的组件：Elasticsearch、RabbitMQ、Nacos、Zipkin……它们让项目看起来很完整，但也让部署成本变得很高。

Vercel 版做的是减法：只保留个人站点真正需要的东西。写文章、看文章、搜索、归档。

减法之后，系统反而更稳定，也更容易长期维护。

## 写作的意义

我一直觉得，写作是检验理解的最好方式。能把一件事讲清楚，说明你真的懂了；讲不清楚，说明还停留在“会用”的层面。

所以这个博客会继续更新下去。不为流量，只为记录。`;
}

type SeedArticle = {
  uid: string;
  title: string;
  summary: string;
  content: string;
  blogSortUid: string;
  tagUids: string[];
  coverUrl: string | null;
  level: number;
  sort: number;
  createTime: Date;
  type?: number;
  outsideLink?: string | null;
};

const articles: SeedArticle[] = [
  {
    uid: blogUids[0],
    title: "欢迎来到源殇博客",
    summary: "源殇博客基于原版 mogu_blog_v2 的主题与功能，用 Next.js + Prisma 重构，可零运维部署在 Vercel。",
    content: contentWelcome(),
    blogSortUid: sortUids[0],
    tagUids: [tagUids[0], tagUids[1], tagUids[2]],
    coverUrl: "/static/covers/cover-1.svg",
    level: 1,
    sort: 100,
    createTime: new Date("2026-11-20T10:00:00+08:00"),
  },
  {
    uid: blogUids[1],
    title: "Next.js App Router 核心概念速览",
    summary: "Server Component、文件系统路由、动态段、缓存与 revalidate，一文梳理 App Router 的关键概念。",
    content: contentNextjs(),
    blogSortUid: sortUids[0],
    tagUids: [tagUids[0], tagUids[2], tagUids[9]],
    coverUrl: "/static/covers/cover-2.svg",
    level: 1,
    sort: 95,
    createTime: new Date("2026-11-12T09:30:00+08:00"),
  },
  {
    uid: blogUids[2],
    title: "从 Spring Cloud 到 Vercel：源殇博客重构记录",
    summary: "MySQL、Redis、ES、RabbitMQ、MinIO 分别如何替换？哪些能力被保留，哪些被放弃？",
    content: contentMigration(),
    blogSortUid: sortUids[0],
    tagUids: [tagUids[5], tagUids[6], tagUids[1]],
    coverUrl: "/static/covers/cover-3.svg",
    level: 1,
    sort: 90,
    createTime: new Date("2026-10-30T20:10:00+08:00"),
  },
  {
    uid: blogUids[3],
    title: "Prisma + PostgreSQL 在 Serverless 中的最佳实践",
    summary: "连接池、单例、迁移、索引与查询优化，Serverless 场景下使用 Prisma 的完整清单。",
    content: contentPrisma(),
    blogSortUid: sortUids[0],
    tagUids: [tagUids[3], tagUids[4], tagUids[10]],
    coverUrl: "/static/covers/cover-4.svg",
    level: 2,
    sort: 85,
    createTime: new Date("2026-10-18T14:20:00+08:00"),
  },
  {
    uid: blogUids[4],
    title: "用 Vercel Blob 管理博客图片",
    summary: "Serverless 文件系统只读？用 Vercel Blob 实现图片上传与 CDN 分发。",
    content: contentBlob(),
    blogSortUid: sortUids[0],
    tagUids: [tagUids[1], tagUids[0]],
    coverUrl: "/static/covers/cover-5.svg",
    level: 2,
    sort: 80,
    createTime: new Date("2026-09-25T11:00:00+08:00"),
  },
  {
    uid: blogUids[5],
    title: "Java 并发编程：JUC 核心组件总结",
    summary: "线程池、CountDownLatch、CyclicBarrier、Semaphore、并发集合与 AQS。",
    content: contentJuc(),
    blogSortUid: sortUids[1],
    tagUids: [tagUids[5], tagUids[6], tagUids[10]],
    coverUrl: "/static/covers/cover-6.svg",
    level: 3,
    sort: 75,
    createTime: new Date("2026-09-10T19:40:00+08:00"),
  },
  {
    uid: blogUids[6],
    title: "Vue 3 响应式原理笔记",
    summary: "Proxy、track/trigger、ref 与 reactive、computed 缓存，以及与 React 的差异。",
    content: contentVue(),
    blogSortUid: sortUids[1],
    tagUids: [tagUids[7], tagUids[9], tagUids[2]],
    coverUrl: "/static/covers/cover-7.svg",
    level: 4,
    sort: 70,
    createTime: new Date("2026-08-22T16:15:00+08:00"),
  },
  {
    uid: blogUids[7],
    title: "MySQL 索引与执行计划入门",
    summary: "B+ 树、聚簇索引、二级索引、EXPLAIN、联合索引最左前缀与常见误区。",
    content: contentMysql(),
    blogSortUid: sortUids[1],
    tagUids: [tagUids[8], tagUids[10], tagUids[4]],
    coverUrl: "/static/covers/cover-8.svg",
    level: 3,
    sort: 65,
    createTime: new Date("2026-08-05T10:05:00+08:00"),
  },
  {
    uid: blogUids[8],
    title: "生活随笔：写作让我保持思考",
    summary: "重构博客的一些碎碎念，以及为什么我会继续写下去。",
    content: contentLife(),
    blogSortUid: sortUids[2],
    tagUids: [tagUids[11]],
    coverUrl: "/static/covers/cover-9.svg",
    level: 0,
    sort: 60,
    createTime: new Date("2026-07-15T21:30:00+08:00"),
  },
];

const moreArticles: SeedArticle[] = [
  {
    uid: blogUids[9],
    title: "TypeScript 类型体操入门",
    summary: "从 Partial、Pick 到条件类型与 infer，用业务里常见的例子理解 TypeScript 类型系统。",
    content: `# TypeScript 类型体操入门

TypeScript 的类型系统不只是给变量加标注，它本身可以完成很多计算。理解常用工具类型的实现，能让我们写出更安全、更易维护的接口类型。

## 常用工具类型

- Partial：把所有属性变成可选
- Required：把所有属性变成必填
- Pick：挑选部分属性
- Omit：排除部分属性
- Record：构造键值映射

## 条件类型与 infer

~~~ts
type ElementType<T> = T extends (infer U)[] ? U : never;
type A = ElementType<string[]>; // string
~~~

infer 可以在条件类型中捕获类型片段，是很多高级类型的基础。

## 实战：提取接口字段

~~~ts
type User = { id: number; name: string; email: string };
type UserContact = Pick<User, "name" | "email">;
type UserWithoutId = Omit<User, "id">;
~~~

## 小结

类型体操不是目的。先从业务中重复出现的类型开始抽象，等到确实需要时再引入条件类型和映射类型，代码会更容易读懂。`,
    blogSortUid: sortUids[0],
    tagUids: [tagUids[9], tagUids[2], tagUids[0]],
    coverUrl: "/static/covers/cover-2.svg",
    level: 0,
    sort: 55,
    createTime: new Date("2026-06-28T15:10:00+08:00"),
  },
  {
    uid: blogUids[10],
    title: "Git 常用工作流与分支策略",
    summary: "主干开发、Git Flow、PR 审查与提交信息规范，整理一套适合个人和小团队的工作流。",
    content: `# Git 常用工作流与分支策略

使用 Git 的关键不是记住多少命令，而是形成稳定的协作习惯。

## 三种常见工作流

1. 主干开发：所有改动合入 main，通过短分支和 PR 审查控制质量。
2. Git Flow：main、develop、feature、release、hotfix 分支各司其职。
3. Trunk Based：小步提交，频繁集成，配合自动化测试。

## 个人项目推荐做法

- 每次功能开发开一个短分支
- 提交信息写清楚“做了什么”和“为什么”
- 合并前先 rebase 或 squash，保持主线整洁

~~~bash
git switch -c feat/article-search
git add .
git commit -m "feat: 支持按标签筛选文章"
git push -u origin feat/article-search
~~~

## 避免常见坑

不要直接在主分支上长期堆积未提交的修改；遇到冲突时先看清楚两边改动的意图，再手动合并。`,
    blogSortUid: sortUids[0],
    tagUids: [tagUids[10], tagUids[9]],
    coverUrl: "/static/covers/cover-3.svg",
    level: 3,
    sort: 58,
    createTime: new Date("2026-06-05T09:40:00+08:00"),
  },
  {
    uid: blogUids[11],
    title: "Spring Boot 自动配置原理",
    summary: "从 @SpringBootApplication 到自动配置类加载，梳理 Spring Boot 自动配置的关键流程。",
    content: `# Spring Boot 自动配置原理

Spring Boot 的核心卖点之一是“开箱即用”，背后依赖的是自动配置机制。

## 启动入口

~~~java
@SpringBootApplication
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }
}
~~~

@SpringBootApplication 组合了 @SpringBootConfiguration、@ComponentScan 和 @EnableAutoConfiguration。

## 自动配置类的加载

早期版本通过 META-INF/spring.factories 加载自动配置类，新版本改为 META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports。

## 条件注解

自动配置类通常配合以下注解按需生效：

- @ConditionalOnClass
- @ConditionalOnMissingBean
- @ConditionalOnProperty

## 排查技巧

启动时加上 --debug 参数可以查看自动配置报告，快速定位某个配置为什么没有生效。`,
    blogSortUid: sortUids[1],
    tagUids: [tagUids[6], tagUids[5], tagUids[10]],
    coverUrl: "/static/covers/cover-6.svg",
    level: 4,
    sort: 57,
    createTime: new Date("2026-05-18T20:30:00+08:00"),
  },
  {
    uid: blogUids[12],
    title: "JVM 内存模型与垃圾回收笔记",
    summary: "堆、栈、方法区、回收算法与常见收集器，一篇笔记梳理 JVM 内存管理基础。",
    content: `# JVM 内存模型与垃圾回收笔记

## 运行时数据区

- 程序计数器：当前线程执行的字节码行号
- 虚拟机栈：方法调用的栈帧
- 本地方法栈：native 方法
- 堆：对象实例与数组
- 方法区：类元信息、常量、静态变量

## 垃圾回收基础

判断对象是否可回收通常使用可达性分析，从 GC Roots 出发标记存活对象。

常见算法包括标记清除、复制、标记整理和分代收集。

## 常见收集器

| 收集器 | 特点 |
| --- | --- |
| Serial | 单线程，适合小内存 |
| Parallel | 多线程吞吐优先 |
| CMS | 低延迟，已废弃 |
| G1 | 分区收集，均衡吞吐与延迟 |
| ZGC | 超低停顿，适合大堆 |

## 调优思路

先从监控数据定位问题：是内存泄漏、频繁 Full GC，还是停顿时间过长。不要凭感觉直接改参数。`,
    blogSortUid: sortUids[1],
    tagUids: [tagUids[5], tagUids[10]],
    coverUrl: "/static/covers/cover-8.svg",
    level: 0,
    sort: 50,
    createTime: new Date("2026-04-22T11:20:00+08:00"),
  },
  {
    uid: blogUids[13],
    title: "PostgreSQL 查询优化实战",
    summary: "结合 EXPLAIN ANALYZE、索引选择与表连接顺序，总结 PostgreSQL 查询优化的常用方法。",
    content: `# PostgreSQL 查询优化实战

## 先看执行计划

~~~sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT uid, title, create_time
FROM t_blog
WHERE status = 1 AND is_publish = '1'
ORDER BY create_time DESC
LIMIT 10;
~~~

重点关注 rows、actual time、loops 以及 Buffers 中的 shared hit/read。

## 索引设计原则

- 为高频过滤字段建立索引
- 联合索引注意最左前缀
- 排序字段与过滤字段组合时，可以考虑覆盖索引

## 一个常见问题

> 在低区分度字段上单独建索引，往往不如不建。

例如 status 只有 0/1 两个值，单独索引的收益很低，应该与 create_time 等字段组合。

## 分页优化

深分页时 OFFSET 会扫描大量行，可以改用游标分页（基于上一页最后一条记录的排序字段）来优化。`,
    blogSortUid: sortUids[0],
    tagUids: [tagUids[4], tagUids[8], tagUids[10]],
    coverUrl: "/static/covers/cover-4.svg",
    level: 0,
    sort: 49,
    createTime: new Date("2026-04-03T16:45:00+08:00"),
  },
  {
    uid: blogUids[14],
    title: "React Server Components 实践笔记",
    summary: "默认在服务端渲染，按需下沉到客户端：整理 RSC 的边界、数据获取与常见误区。",
    content: `# React Server Components 实践笔记

## 默认服务端

在 App Router 中，组件默认是 Server Component，可以直接读取数据库或调用内部服务。

~~~tsx
export default async function Page() {
  const posts = await prisma.blog.findMany({ take: 10 });
  return <PostList posts={posts} />;
}
~~~

## 客户端边界

需要状态、事件或浏览器 API 时，在文件顶部添加 "use client"。

## 常见误区

1. 把整个页面都标记为客户端组件，失去服务端渲染优势。
2. 在客户端组件里直接导入 Prisma。
3. 传递不可序列化的数据给客户端组件。

## 组合方式

让服务端组件负责取数据，把交互部分拆成小的客户端组件，通过 props 传递必要数据。`,
    blogSortUid: sortUids[0],
    tagUids: [tagUids[2], tagUids[0], tagUids[9]],
    coverUrl: "/static/covers/cover-7.svg",
    level: 1,
    sort: 52,
    createTime: new Date("2026-03-15T10:00:00+08:00"),
  },
  {
    uid: blogUids[15],
    title: "Vercel 部署常见问题排查",
    summary: "环境变量、数据库连接、构建缓存与函数超时，整理 Vercel 部署中最常见的问题与解决思路。",
    content: `# Vercel 部署常见问题排查

## 环境变量不生效

检查变量是否添加到了正确的环境（Production / Preview / Development），修改后需要重新部署。

## 数据库连接失败

Serverless 环境会创建较多短连接，建议使用带连接池的连接串，并在 Prisma 中限制连接数。

~~~text
postgres://user:pass@host/db?sslmode=require&pgbouncer=true&connection_limit=1
~~~

## 构建失败

先看 Build Logs 中第一条报错。Prisma 项目常见问题是忘记在构建命令里执行 prisma generate。

## 函数超时

避免在接口里做大量同步写操作或全表扫描。批量任务更适合放在本地脚本或定时任务中。`,
    blogSortUid: sortUids[0],
    tagUids: [tagUids[1], tagUids[0]],
    coverUrl: "/static/covers/cover-5.svg",
    level: 3,
    sort: 51,
    createTime: new Date("2026-02-24T14:25:00+08:00"),
  },
  {
    uid: blogUids[16],
    title: "开源项目阅读：Prisma 迁移系统",
    summary: "从 schema.prisma 到迁移文件，了解 Prisma Migrate 如何比较结构并生成 SQL。",
    content: `# 开源项目阅读：Prisma 迁移系统

Prisma 的工作流通常包含三个步骤：

1. 修改 schema.prisma 描述数据模型
2. 生成迁移 SQL
3. 应用到数据库

## 迁移与 db push 的区别

- migrate dev：生成迁移文件，适合开发阶段和团队协作
- migrate deploy：只应用已有迁移，适合生产环境
- db push：直接同步结构，不生成迁移记录，适合原型阶段

## 结构对比

迁移系统会把当前数据库结构与 schema 进行对比，生成差异 SQL。

~~~bash
npx prisma migrate dev --name add_article_cover
npx prisma migrate deploy
~~~

## 小结

个人项目可以先用 db push 快速迭代，准备长期维护时再切到正式迁移流程。`,
    blogSortUid: sortUids[3],
    tagUids: [tagUids[3], tagUids[4], tagUids[8]],
    coverUrl: "/static/covers/cover-9.svg",
    level: 0,
    sort: 45,
    createTime: new Date("2026-01-18T09:30:00+08:00"),
  },
  {
    uid: blogUids[17],
    title: "开源项目维护心得：Issue 与 PR 处理",
    summary: "如何写清楚 Issue、如何审查 PR、如何做版本发布，记录个人维护开源项目的一些经验。",
    content: `# 开源项目维护心得：Issue 与 PR 处理

## 写 Issue

一个清晰的 Issue 通常包含：

- 问题现象
- 复现步骤
- 期望结果与实际结果
- 环境信息（版本、系统等）

## 审查 PR

先看目标是否合理，再看实现是否简洁，最后检查边界情况和测试。

不要因为代码风格的小问题忽略了设计层面的风险。

## 发布版本

保持 changelog 清晰，破坏性变更单独标注，并给出迁移说明。`,
    blogSortUid: sortUids[3],
    tagUids: [tagUids[10], tagUids[9], tagUids[11]],
    coverUrl: "/static/covers/cover-1.svg",
    level: 0,
    sort: 40,
    createTime: new Date("2025-12-20T21:00:00+08:00"),
  },
  {
    uid: blogUids[18],
    title: "读书笔记：《重构》",
    summary: "改善既有代码的设计：把重构手法与日常开发中的小步改进结合起来。",
    content: `# 读书笔记：《重构》

## 什么是重构

在不改变软件外部行为的前提下，改善其内部结构。

## 几个常用手法

- 提炼函数：把过长函数拆成职责清晰的短函数
- 内联变量：去掉没有表达价值的临时变量
- 以多态取代条件表达式
- 搬移字段 / 搬移函数

## 重构的前提

需要有可靠的测试保护。没有测试时，先补最小可用的回归测试，再开始结构调整。

## 感受

重构不是一次性大工程，而是每次修改代码时顺手做的小步改善。`,
    blogSortUid: sortUids[1],
    tagUids: [tagUids[10], tagUids[11]],
    coverUrl: "/static/covers/cover-3.svg",
    level: 4,
    sort: 44,
    createTime: new Date("2025-12-01T20:15:00+08:00"),
  },
  {
    uid: blogUids[19],
    title: "Vue 与 React 状态管理对比",
    summary: "响应式依赖追踪与不可变数据更新，对比两种框架在状态管理上的设计取舍。",
    content: `# Vue 与 React 状态管理对比

## Vue：细粒度响应式

Vue 通过 Proxy 追踪依赖，状态变化时精确更新相关组件。

~~~ts
const count = ref(0);
const double = computed(() => count.value * 2);
~~~

## React：不可变数据与调度

React 强调单向数据流和不可变更新，状态变化会触发组件重新渲染，再通过 diff 计算最小更新。

~~~tsx
const [count, setCount] = useState(0);
~~~

## 选型建议

- 团队熟悉哪种心智模型，就优先使用哪种
- 大型应用关注状态边界与数据流清晰度
- 不要为了“框架最新”而频繁更换技术栈`,
    blogSortUid: sortUids[1],
    tagUids: [tagUids[7], tagUids[2], tagUids[9]],
    coverUrl: "/static/covers/cover-2.svg",
    level: 0,
    sort: 35,
    createTime: new Date("2025-11-11T18:30:00+08:00"),
  },
  {
    uid: blogUids[20],
    title: "周末骑行小记",
    summary: "没有封面的随笔，记录一个普通周末的骑行路线和沿途感受。",
    content: `# 周末骑行小记

周六早上六点出门，沿着河边一路向西。

没有特别的目的地，只是想离开屏幕几个小时。风有点大，路边的树叶已经变了颜色。

中途在一个小摊吃了碗面，老板问我是不是经常骑这条线。我说第一次来，他给我指了一条更安静的乡道。

回程的时候太阳落山，整个人很累，但脑子特别清醒。

有时候写代码遇到的问题，也是在这样放空的时候突然想通的。`,
    blogSortUid: sortUids[2],
    tagUids: [tagUids[11]],
    coverUrl: null,
    level: 0,
    sort: 30,
    createTime: new Date("2025-10-05T17:00:00+08:00"),
  },
  {
    uid: blogUids[21],
    title: "关于坚持写作这件事",
    summary: "输出倒逼输入，记录本身就是一种积累。",
    content: `# 关于坚持写作这件事

刚开始写博客的时候，总想写“大而全”的文章，结果每一篇都写到一半就放弃了。

后来改变了策略：一次只讲清一个小问题，写短一点也没关系。

## 三个小习惯

- 遇到问题先记关键字，周末再整理成文
- 文章开头先写结论
- 写完后隔一天再读一遍

## 写给自己

比起阅读量，更重要的是把当时想明白的事情留下来。`,
    blogSortUid: sortUids[2],
    tagUids: [tagUids[11], tagUids[9]],
    coverUrl: "/static/covers/cover-9.svg",
    level: 0,
    sort: 28,
    createTime: new Date("2025-09-08T22:10:00+08:00"),
  },
  {
    uid: blogUids[22],
    title: "Linux 性能排查基础命令",
    summary: "top、vmstat、iostat、free、ss，掌握服务器性能排查的入门命令。",
    content: `# Linux 性能排查基础命令

## 看整体负载

~~~bash
uptime
top
~~~


## 看内存

~~~bash
free -h
~~~

## 看磁盘 IO

~~~bash
iostat -xz 1
~~~

## 看网络连接

~~~bash
ss -s
ss -lntp
~~~

## 排查顺序

先确认是 CPU、内存、磁盘还是网络瓶颈，再针对性定位具体进程。不要一上来就重启服务。`,
    blogSortUid: sortUids[1],
    tagUids: [tagUids[10], tagUids[8]],
    coverUrl: "/static/covers/cover-8.svg",
    level: 0,
    sort: 25,
    createTime: new Date("2025-08-16T13:50:00+08:00"),
  },
  {
    uid: blogUids[23],
    title: "年度总结与新年计划",
    summary: "回顾过去一年的学习与生活，写下新一年的几个小目标。",
    content: `# 年度总结与新年计划

## 今年完成的事

- 整理并重构了个人博客
- 系统学习了数据库与后端基础
- 保持了每月至少两篇笔记的节奏

## 不足

有时候追求完美，导致文章写完迟迟不发布；也有一些学习计划半途而废。

## 新年的几个小目标

1. 继续稳定输出技术笔记
2. 每个月精读一个开源项目
3. 保持运动，少熬夜

慢一点没关系，重要的是持续向前。`,
    blogSortUid: sortUids[2],
    tagUids: [tagUids[11]],
    coverUrl: "/static/covers/cover-5.svg",
    level: 0,
    sort: 22,
    createTime: new Date("2025-07-20T20:00:00+08:00"),
  },
  {
    uid: blogUids[24],
    title: "推荐一个很好的博客主题（外链）",
    summary: "外部推广链接测试：点击后应在新窗口打开原项目仓库。",
    content: `# 推荐一个很好的博客主题

这是一条外链推广测试文章，点击卡片或轮播时会直接跳转到外部链接。`,
    blogSortUid: sortUids[0],
    tagUids: [tagUids[9], tagUids[10]],
    coverUrl: "/static/covers/cover-1.svg",
    level: 0,
    sort: 20,
    createTime: new Date("2025-06-15T10:30:00+08:00"),
    type: 1,
    outsideLink: "https://gitee.com/moxi159753/mogu_blog_v2",
  },
];

articles.push(...moreArticles);

const navbars = [
  { name: "首页", url: "/", sort: 0 },
  { name: "分类", url: "/classify", sort: 1 },
  { name: "标签", url: "/tag", sort: 2 },
  { name: "归档", url: "/sort", sort: 3 },
  { name: "专题", url: "/subject", sort: 4 },
  { name: "学习教程", url: "/share", sort: 5 },
  { name: "时间轴", url: "/time", sort: 6 },
  { name: "关于", url: "/about", sort: 7 },
];

const params = {
  BLOG_NEW_COUNT: "10",
  BLOG_FIRST_COUNT: "5",
  BLOG_SECOND_COUNT: "2",
  BLOG_THIRD_COUNT: "3",
  BLOG_FOURTH_COUNT: "5",
  BLOG_HOT_COUNT: "5",
  HOT_TAG_COUNT: "20",
  FRIENDLY_LINK_COUNT: "30",
};

async function main() {
  console.log("开始写入种子数据…");

  const passwordHash = await bcrypt.hash("admin123", 10);

  await prisma.admin.upsert({
    where: { uid: ADMIN_UID },
    // 已存在时不覆盖密码和个人资料，避免重复执行 seed 重置管理员信息
    update: {
      userName: "admin",
    },
    create: {
      uid: ADMIN_UID,
      userName: "admin",
      passWord: passwordHash,
      nickName: "源殇",
      email: "yuanshang@example.com",
      occupation: "全栈开发者",
      summary:
        "一个热爱技术、喜欢记录与分享的开发者。目前关注 Java、前端工程化与 Serverless。",
      personResume:
        "# 你好，我是源殇\n\n" +
        "这里是我的个人博客，主要记录技术学习与生活思考。\n\n" +
        "## 我关注的方向\n\n" +
        "- Java / Spring 生态\n" +
        "- Vue / React / Next.js\n" +
        "- 数据库与系统设计\n" +
        "- Serverless 与云原生\n\n" +
        "## 联系我\n\n" +
        "欢迎浏览我的文章，一起交流学习。",
      avatar: "/static/images/defaultAvatar.png",
      github: "",
      gitee: "",
      status: 1,
    },
  });

  await prisma.webConfig.upsert({
    where: { uid: WEB_CONFIG_UID },
    update: {
      name: "源殇博客",
      title: "源殇博客 - 专注于技术分享的博客",
      summary:
        "源殇博客 —— 一个专注于技术分享与记录的个人博客，欢迎交流学习。",
      keyword: "源殇博客,源殇,Java,Spring,Vue,Next.js,Vercel,技术分享",
      author: "源殇",
      logo: "/logo.svg",
      recordNum: "",
      github: "",
      gitee: "",
      qqNumber: "",
      qqGroup: "",
      weChat: "",
      email: "",
      showList: "",
      status: 1,
    },
    create: {
      uid: WEB_CONFIG_UID,
      name: "源殇博客",
      title: "源殇博客 - 专注于技术分享的博客",
      summary:
        "源殇博客 —— 一个专注于技术分享与记录的个人博客，欢迎交流学习。",
      keyword: "源殇博客,源殇,Java,Spring,Vue,Next.js,Vercel,技术分享",
      author: "源殇",
      logo: "/logo.svg",
      recordNum: "",
      github: "",
      gitee: "",
      qqNumber: "",
      qqGroup: "",
      weChat: "",
      email: "",
      showList: "",
      status: 1,
    },
  });

  for (const [index, value] of Object.entries(params)) {
    await prisma.sysParams.upsert({
      where: { paramsKey: index },
      update: { paramsValue: value, status: 1 },
      create: {
        uid: uid("p", Object.keys(params).indexOf(index) + 1),
        paramsType: "1",
        paramsName: index,
        paramsKey: index,
        paramsValue: value,
        status: 1,
        sort: 0,
      },
    });
  }

  for (const sort of sorts) {
    await prisma.blogSort.upsert({
      where: { uid: sort.uid },
      update: { ...sort, status: 1 },
      create: { ...sort, status: 1 },
    });
  }

  for (const tag of tags) {
    await prisma.tag.upsert({
      where: { uid: tag.uid },
      update: { ...tag, status: 1 },
      create: { ...tag, status: 1 },
    });
  }

  for (const article of articles) {
    const data = {
      title: article.title,
      summary: article.summary,
      content: article.content,
      tagUid: article.tagUids.join(","),
      coverUrl: article.coverUrl,
      blogSortUid: article.blogSortUid,
      author: "源殇",
      adminUid: ADMIN_UID,
      level: article.level,
      sort: article.sort,
      isOriginal: "1",
      isPublish: "1",
      status: 1,
      type: article.type ?? 0,
      outsideLink: article.outsideLink ?? null,
      articlesPart: "源殇博客",
      createTime: article.createTime,
    };
    await prisma.blog.upsert({
      where: { uid: article.uid },
      update: data,
      create: { uid: article.uid, ...data },
    });
  }

  const links = [
    { title: "参考项目 mogu_blog_v2", url: "https://gitee.com/moxi159753/mogu_blog_v2", summary: "原版参考项目仓库" },
    { title: "Next.js", url: "https://nextjs.org", summary: "React 全栈框架" },
    { title: "Vercel", url: "https://vercel.com", summary: "前端云平台" },
    { title: "Prisma", url: "https://www.prisma.io", summary: "现代 TypeScript ORM" },
    { title: "React", url: "https://react.dev", summary: "用于构建用户界面的 JavaScript 库" },
    { title: "TypeScript", url: "https://www.typescriptlang.org", summary: "JavaScript 的超集" },
    { title: "PostgreSQL", url: "https://www.postgresql.org", summary: "开源关系型数据库" },
    { title: "MDN Web Docs", url: "https://developer.mozilla.org", summary: "Web 开发权威文档" },
    { title: "Vue.js", url: "https://vuejs.org", summary: "渐进式 JavaScript 框架" },
    { title: "Spring", url: "https://spring.io", summary: "Java 企业级开发框架" },
    { title: "Java", url: "https://dev.java", summary: "Java 开发者社区" },
    { title: "Docker", url: "https://www.docker.com", summary: "容器化平台" },
    { title: "Kubernetes", url: "https://kubernetes.io", summary: "容器编排平台" },
    { title: "Node.js", url: "https://nodejs.org", summary: "JavaScript 服务端运行时" },
    { title: "GitHub", url: "https://github.com", summary: "代码托管平台" },
    { title: "Gitee", url: "https://gitee.com", summary: "国内代码托管平台" },
    { title: "Stack Overflow", url: "https://stackoverflow.com", summary: "开发者问答社区" },
    { title: "Redis", url: "https://redis.io", summary: "内存键值数据库" },
    { title: "MySQL", url: "https://www.mysql.com", summary: "开源关系型数据库" },
    { title: "Elasticsearch", url: "https://www.elastic.co", summary: "搜索与分析引擎" },
    { title: "Tailwind CSS", url: "https://tailwindcss.com", summary: "原子化 CSS 框架" },
    { title: "Vite", url: "https://vite.dev", summary: "前端构建工具" },
    { title: "Webpack", url: "https://webpack.js.org", summary: "模块打包工具" },
    { title: "Nuxt", url: "https://nuxt.com", summary: "基于 Vue 的全栈框架" },
    { title: "Ant Design", url: "https://ant.design", summary: "企业级 UI 组件库" },
    { title: "Element Plus", url: "https://element-plus.org", summary: "Vue 3 UI 组件库" },
    { title: "Linux Kernel", url: "https://www.kernel.org", summary: "Linux 内核官网" },
    { title: "Nginx", url: "https://nginx.org", summary: "高性能 Web 服务器" },
    { title: "Cloudflare", url: "https://www.cloudflare.com", summary: "CDN 与网络安全服务" },
    { title: "阮一峰的网络日志", url: "https://www.ruanyifeng.com/blog/", summary: "科技爱好者周刊与前端技术文章" },
  ];
  for (let i = 0; i < links.length; i += 1) {
    await prisma.link.upsert({
      where: { uid: linkUids[i] },
      update: { ...links[i], sort: 100 - i, status: 1, linkStatus: 1 },
      create: {
        uid: linkUids[i],
        ...links[i],
        sort: 100 - i,
        status: 1,
        linkStatus: 1,
      },
    });
  }

  for (let i = 0; i < navbars.length; i += 1) {
    const item = navbars[i];
    await prisma.webNavbar.upsert({
      where: { uid: navbarUids[i] },
      update: { ...item, isShow: 1, status: 1, isJumpExternalUrl: 0 },
      create: {
        uid: navbarUids[i],
        ...item,
        isShow: 1,
        status: 1,
        isJumpExternalUrl: 0,
      },
    });
  }

  // 清理旧版本遗留的留言板导航
  await prisma.webNavbar.deleteMany({ where: { url: "/messageBoard" } });

  await prisma.subject.upsert({
    where: { uid: subjectUid },
    update: {
      title: "Vercel 部署实战",
      summary: "参考原版 mogu_blog_v2 重构到 Next.js + Prisma + Vercel 的完整实践。",
      coverUrl: "/static/covers/cover-1.svg",
      sort: 10,
      status: 1,
    },
    create: {
      uid: subjectUid,
      title: "Vercel 部署实战",
      summary: "参考原版 mogu_blog_v2 重构到 Next.js + Prisma + Vercel 的完整实践。",
      coverUrl: "/static/covers/cover-1.svg",
      sort: 10,
      status: 1,
    },
  });

  await prisma.subjectItem.deleteMany({ where: { subjectUid } });
  await prisma.subjectItem.createMany({
    data: blogUids.slice(0, 5).map((blogUid, index) => ({
      uid: uid("i", index + 1),
      subjectUid,
      blogUid,
      sort: index,
      status: 1,
    })),
  });

  console.log("种子数据写入完成。");
  console.log("后台地址：/admin/login");
  console.log("初始账号：admin / admin123");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
