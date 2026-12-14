import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/response";
import {
  getBlogByOid,
  getBlogByUid,
  getRelatedBlogs,
} from "@/lib/queries";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  ctx: { params: Promise<{ action: string }> }
) {
  const { action } = await ctx.params;
  const sp = request.nextUrl.searchParams;

  switch (action) {
    case "getBlogByUid": {
      const uid = sp.get("uid");
      const oid = Number(sp.get("oid") || 0);
      const blog = uid
        ? await getBlogByUid(uid)
        : oid
        ? await getBlogByOid(oid)
        : null;
      if (!blog) return apiError("博客不存在或已删除");

      const cookieName = `ys_click_${blog.uid}`;
      const clicked = request.cookies.get(cookieName)?.value;
      if (!clicked) {
        await prisma.blog
          .update({
            where: { uid: blog.uid },
            data: { clickCount: { increment: 1 } },
          })
          .catch(() => undefined);
        blog.clickCount += 1;
      }

      const res = apiSuccess(blog);
      if (!clicked) {
        res.cookies.set(cookieName, "1", {
          maxAge: 60 * 60 * 24,
          path: "/",
          httpOnly: true,
          sameSite: "lax",
        });
      }
      return res;
    }

    case "getSameBlogByTagUid": {
      const tagUid = sp.get("tagUid");
      if (!tagUid) return apiError("参数不正确");
      const result = await getBlogPageByTag(tagUid);
      return apiSuccess(result);
    }

    case "getSameBlogByBlogUid": {
      const uid = sp.get("blogUid");
      if (!uid) return apiError("参数不正确");
      const blog = await getBlogByUid(uid);
      if (!blog) return apiSuccess([]);
      return apiSuccess(await getRelatedBlogs(blog, 6));
    }

    default:
      return apiError("未知接口");
  }
}

async function getBlogPageByTag(tagUid: string) {
  const { getBlogPage } = await import("@/lib/queries");
  const result = await getBlogPage({ tagUid, pageSize: 10 });
  return result.records;
}
