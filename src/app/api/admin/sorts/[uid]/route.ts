import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { apiError, apiSuccess, apiUnauthorized } from "@/lib/response";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ uid: string }> };

function str(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function num(value: unknown, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export async function PUT(request: Request, { params }: Ctx) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();
  const { uid } = await params;
  const body = await request.json().catch(() => ({}));
  const sortName = str(body.sortName).trim();
  if (!sortName) return apiError("分类名称不能为空");

  const sort = await prisma.blogSort
    .update({
      where: { uid },
      data: {
        sortName: sortName.slice(0, 255),
        content: str(body.content).slice(0, 500) || null,
        sort: num(body.sort, 0),
        status: num(body.status, 1),
      },
    })
    .catch(() => null);
  if (!sort) return apiError("分类不存在");
  return apiSuccess(sort);
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();
  const { uid } = await params;
  const used = await prisma.blog.count({ where: { blogSortUid: uid } });
  if (used > 0) return apiError(`该分类下还有 ${used} 篇文章，无法删除`);
  await prisma.blogSort.delete({ where: { uid } }).catch(() => undefined);
  return apiSuccess(true);
}
