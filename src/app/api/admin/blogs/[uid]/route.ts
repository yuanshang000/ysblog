import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { apiError, apiSuccess, apiUnauthorized } from "@/lib/response";
import { decorateBlogs } from "@/lib/queries";
import { buildBlogData } from "@/lib/blog-input";
import { parseSiteDateTime } from "@/lib/date";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ uid: string }> };

export async function GET(_request: Request, { params }: Ctx) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();
  const { uid } = await params;
  const blog = await prisma.blog.findUnique({ where: { uid } });
  if (!blog) return apiError("文章不存在");
  const [dto] = await decorateBlogs([blog]);
  return apiSuccess(dto);
}

export async function PUT(request: Request, { params }: Ctx) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();
  const { uid } = await params;
  const body = await request.json().catch(() => ({}));
  const data = buildBlogData(body);
  if (!data.title) return apiError("标题不能为空");

  const createTime = body.createTime
    ? parseSiteDateTime(String(body.createTime))
    : undefined;

  const blog = await prisma.blog
    .update({
      where: { uid },
      data: {
        ...data,
        ...(createTime && !Number.isNaN(createTime.getTime())
          ? { createTime }
          : {}),
      },
    })
    .catch(() => null);
  if (!blog) return apiError("文章不存在");
  return apiSuccess({ uid: blog.uid, oid: blog.oid });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();
  const { uid } = await params;
  await prisma.blog.delete({ where: { uid } }).catch(() => undefined);
  return apiSuccess(true);
}
