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
  const content = str(body.content).trim();
  if (!content) return apiError("标签名称不能为空");

  const tag = await prisma.tag
    .update({
      where: { uid },
      data: {
        content: content.slice(0, 1000),
        sort: num(body.sort, 0),
        status: num(body.status, 1),
      },
    })
    .catch(() => null);
  if (!tag) return apiError("标签不存在");
  return apiSuccess(tag);
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();
  const { uid } = await params;
  await prisma.tag.delete({ where: { uid } }).catch(() => undefined);
  return apiSuccess(true);
}
