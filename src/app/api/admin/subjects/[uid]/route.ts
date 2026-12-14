import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { apiError, apiSuccess, apiUnauthorized } from "@/lib/response";
import { newUid } from "@/lib/uid";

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
  if (!title) return apiError("专题标题不能为空");

  const subject = await prisma.subject
    .update({
      where: { uid },
      data: {
        title: title.slice(0, 255),
        summary: str(body.summary).slice(0, 500) || null,
        coverUrl: str(body.coverUrl) || null,
        sort: num(body.sort, 0),
        status: num(body.status, 1),
      },
    })
    .catch(() => null);
  if (!subject) return apiError("专题不存在");

  if (Array.isArray(body.blogUids)) {
    const blogUids = body.blogUids.filter(
      (v: unknown): v is string => typeof v === "string"
    );
    await prisma.subjectItem.deleteMany({ where: { subjectUid: uid } });
    if (blogUids.length) {
      await prisma.subjectItem.createMany({
        data: blogUids.map((blogUid: string, index: number) => ({
          uid: newUid(),
          subjectUid: uid,
          blogUid,
          sort: index,
          status: 1,
        })),
      });
    }
  }

  return apiSuccess(subject);
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();
  const { uid } = await params;
  await prisma.subjectItem.deleteMany({ where: { subjectUid: uid } });
  await prisma.subject.delete({ where: { uid } }).catch(() => undefined);
  return apiSuccess(true);
}
