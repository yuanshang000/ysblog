import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";

/**
 * Vercel 构建时执行：
 * - 用幂等的 init.sql 创建缺失的表，避免 Prisma schema engine 在
 *   Prisma Postgres 的迁移角色上占用过多连接
 * - 数据库为空时写入种子数据；已有文章时跳过，避免覆盖线上内容
 */

const INIT_SQL = readFileSync(join(process.cwd(), "prisma/init.sql"), "utf8");

function normalizeUrl(raw: string, pooled: boolean) {
  try {
    const url = new URL(raw);
    url.searchParams.set("connection_limit", "1");
    url.searchParams.set("pool_timeout", "30");
    if (pooled) url.searchParams.set("pgbouncer", "true");
    return url.toString();
  } catch {
    return raw;
  }
}

function statements() {
  return INIT_SQL.split(/;\s*(?:\r?\n|$)/)
    .map((sql) => sql.trim())
    .filter(Boolean);
}

async function tryUrl(
  raw: string,
  pooled: boolean
): Promise<string | null> {
  const url = normalizeUrl(raw, pooled);
  const client = new PrismaClient({ datasourceUrl: url });
  try {
    for (const statement of statements()) {
      await client.$executeRawUnsafe(statement);
    }
    console.log("[db-init] 表结构检查/创建完成");
    return url;
  } catch (error) {
    console.warn(
      `[db-init] 使用 ${pooled ? "pooled" : "direct"} 连接初始化失败：${
        (error as Error).message
      }`
    );
    return null;
  } finally {
    await client.$disconnect().catch(() => undefined);
  }
}

async function main() {
  const candidates: { raw: string; pooled: boolean }[] = [];
  if (process.env.DATABASE_URL_POOLED) {
    candidates.push({ raw: process.env.DATABASE_URL_POOLED, pooled: true });
  }
  if (process.env.DATABASE_URL) {
    candidates.push({ raw: process.env.DATABASE_URL, pooled: false });
  }
  if (!candidates.length) {
    throw new Error("缺少 DATABASE_URL / DATABASE_URL_POOLED");
  }

  let connectedUrl: string | null = null;
  for (const candidate of candidates) {
    connectedUrl = await tryUrl(candidate.raw, candidate.pooled);
    if (connectedUrl) break;
  }
  if (!connectedUrl) {
    throw new Error("无法连接数据库或初始化表结构失败");
  }

  const prisma = new PrismaClient({ datasourceUrl: connectedUrl });
  let count = 0;
  try {
    count = await prisma.blog.count();
  } finally {
    await prisma.$disconnect().catch(() => undefined);
  }

  if (count > 0) {
    console.log(`[seed-if-empty] 数据库已有 ${count} 篇文章，跳过种子数据`);
    return;
  }

  console.log("[seed-if-empty] 数据库为空，开始写入种子数据…");
  execFileSync("npx", ["--no-install", "tsx", "prisma/seed.ts"], {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: connectedUrl },
  });
  console.log("[seed-if-empty] 种子数据写入完成");
}

main().catch((error) => {
  console.error("[seed-if-empty] 失败：", error);
  process.exit(1);
});
