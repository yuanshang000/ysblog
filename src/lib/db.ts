import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Prisma Postgres 集成会同时提供直连（DATABASE_URL）与连接池
 * （DATABASE_URL_POOLED）地址。Serverless 运行时必须使用连接池，
 * 否则每个函数实例都会占用一个直连，容易触发 too many connections。
 */
function runtimeDatabaseUrl() {
  const raw = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL;
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    url.searchParams.set("connection_limit", "5");
    url.searchParams.set("pool_timeout", "30");
    if (url.hostname.includes("pooled")) {
      url.searchParams.set("pgbouncer", "true");
    }
    return url.toString();
  } catch {
    return raw;
  }
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: runtimeDatabaseUrl(),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
