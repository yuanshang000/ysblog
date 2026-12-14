import { execFileSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

/**
 * Vercel 构建时执行：
 * - 数据库为空时自动写入种子数据
 * - 已有文章时跳过，避免覆盖线上内容
 *
 * 需要在 `prisma db push` 之后运行。
 */
const prisma = new PrismaClient();

async function main() {
  const count = await prisma.blog.count();
  await prisma.$disconnect();

  if (count > 0) {
    console.log(`[seed-if-empty] 数据库已有 ${count} 篇文章，跳过种子数据`);
    return;
  }

  console.log("[seed-if-empty] 数据库为空，开始写入种子数据…");
  execFileSync("npx", ["--no-install", "tsx", "prisma/seed.ts"], {
    stdio: "inherit",
    env: process.env,
  });
  console.log("[seed-if-empty] 种子数据写入完成");
}

main().catch(async (error) => {
  console.error("[seed-if-empty] 失败：", error);
  await prisma.$disconnect().catch(() => undefined);
  process.exit(1);
});
