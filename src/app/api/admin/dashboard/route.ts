import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { apiSuccess, apiUnauthorized } from "@/lib/response";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();

  const [
    blogCount,
    draftCount,
    sortCount,
    tagCount,
    linkCount,
    visitCount,
    recentBlogs,
  ] = await Promise.all([
    prisma.blog.count(),
    prisma.blog.count({ where: { isPublish: "0" } }),
    prisma.blogSort.count(),
    prisma.tag.count(),
    prisma.link.count(),
    prisma.webVisit.count(),
    prisma.blog.findMany({
      orderBy: { createTime: "desc" },
      take: 5,
      select: {
        uid: true,
        oid: true,
        title: true,
        createTime: true,
        isPublish: true,
        clickCount: true,
      },
    }),
  ]);

  return apiSuccess({
    stats: {
      blogCount,
      draftCount,
      sortCount,
      tagCount,
      linkCount,
      visitCount,
    },
    recentBlogs,
  });
}
