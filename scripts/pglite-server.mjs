/**
 * 本地快速预览用的 PGlite 服务（PostgreSQL 的 WASM 版本）。
 *
 * 用途：没有安装 PostgreSQL / Docker 时，在 127.0.0.1:5432 提供一个
 * 兼容 PostgreSQL 协议的数据库，让 Prisma 可以正常连接。
 *
 * 注意：
 * - 数据保存在项目下的 .pglite-data 目录。
 * - DATABASE_URL 必须带 pgbouncer=true，否则 Prisma 的命名预处理语句
 *   会在 PGlite 单连接模型下冲突（prepared statement already exists）。
 * - 仅用于本地预览；正式部署请使用 Vercel Postgres / Neon / Supabase 等。
 *
 * 启动：
 *   npm run db:local
 */

import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const dataDir =
  process.env.PGLITE_DATA_DIR || join(process.cwd(), ".pglite-data");
const port = Number(process.env.PGLITE_PORT || 5432);

const db = await PGlite.create({ dataDir });
const server = new PGLiteSocketServer({
  db,
  port,
  host: "127.0.0.1",
  maxConnections: 1,
});

await server.start();
console.log(`PGlite 已启动：postgresql://127.0.0.1:${port}/postgres`);
console.log(`数据目录：${dataDir}`);
console.log("DATABASE_URL 请使用：postgresql://postgres:postgres@127.0.0.1:5432/postgres?sslmode=disable&pgbouncer=true&connection_limit=1");

async function shutdown() {
  try {
    await server.stop();
    await db.close();
  } finally {
    process.exit(0);
  }
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
