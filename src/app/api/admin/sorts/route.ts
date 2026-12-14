import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { apiError, apiSuccess, apiUnauthorized } from "@/lib/response";
import { newUid } from "@/lib/uid";

export const dynamic = "force-dynamic";

function str(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function num(value: unknown, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();
  const sorts = await prisma.blogSort.findMany({
    orderBy: [{ sort: "desc" }, { createTime: "asc" }],
  });
  return apiSuccess(sorts);
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();
  const body = await request.json().catch(() => ({}));
  const sortName = str(body.sortName).trim();
  if (!sortName) return apiError("分类名称不能为空");
  const sort = await prisma.blogSort.create({
    data: {
      uid: newUid(),
      sortName: sortName.slice(0, 255),
      content: str(body.content).slice(0, 500) || null,
      sort: num(body.sort, 0),
      status: num(body.status, 1),
    },
  });
  return apiSuccess(sort);
}
