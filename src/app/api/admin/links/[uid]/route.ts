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
  const title = str(body.title).trim();
  const url = str(body.url).trim();
  if (!title || !url) return apiError("标题和链接不能为空");

  const link = await prisma.link
    .update({
      where: { uid },
      data: {
        title: title.slice(0, 255),
        summary: str(body.summary).slice(0, 500) || null,
        url: url.slice(0, 1024),
        email: str(body.email) || null,
        sort: num(body.sort, 0),
        status: num(body.status, 1),
        linkStatus: num(body.linkStatus, 1),
      },
    })
    .catch(() => null);
  if (!link) return apiError("友链不存在");
  return apiSuccess(link);
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();
  const { uid } = await params;
  await prisma.link.delete({ where: { uid } }).catch(() => undefined);
  return apiSuccess(true);
}
