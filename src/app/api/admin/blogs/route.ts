import { NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { apiError, apiSuccess, apiUnauthorized } from "@/lib/response";
import { decorateBlogs } from "@/lib/queries";
import { pageResult } from "@/lib/dto";
import { newUid } from "@/lib/uid";
import { buildBlogData } from "@/lib/blog-input";
import { parseSiteDateTime } from "@/lib/date";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();

  const sp = request.nextUrl.searchParams;
  const currentPage = Math.max(1, Number(sp.get("currentPage") || 1));
  const pageSize = Math.min(100, Math.max(1, Number(sp.get("pageSize") || 20)));
  const keyword = (sp.get("keyword") || "").trim();
  const sortUid = sp.get("sortUid") || "";

  const where: Prisma.BlogWhereInput = {};
  if (keyword) {
    where.OR = [
      { title: { contains: keyword, mode: "insensitive" } },
      { summary: { contains: keyword, mode: "insensitive" } },
    ];
  }
  if (sortUid) where.blogSortUid = sortUid;

  const [total, rows] = await Promise.all([
    prisma.blog.count({ where }),
    prisma.blog.findMany({
      where,
      orderBy: [{ createTime: "desc" }],
      skip: (currentPage - 1) * pageSize,
      take: pageSize,
      omit: { content: true },
    }),
  ]);

  return apiSuccess(
    pageResult(await decorateBlogs(rows as never), total, currentPage, pageSize)
  );
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();

  const body = await request.json().catch(() => ({}));
  const data = buildBlogData(body);
  if (!data.title) return apiError("标题不能为空");

  const createTime = body.createTime
    ? parseSiteDateTime(String(body.createTime))
    : new Date();

  const blog = await prisma.blog.create({
    data: {
      ...data,
      uid: newUid(),
      adminUid: session.uid,
      createTime: Number.isNaN(createTime.getTime()) ? new Date() : createTime,
    },
  });

  return apiSuccess({ uid: blog.uid, oid: blog.oid });
}
