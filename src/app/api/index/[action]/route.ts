import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/response";
import {
  getBlogPage,
  getHotBlogs,
  getHotTags,
  getLinks,
} from "@/lib/queries";
import { getNavbars, getParams, getWebConfig } from "@/lib/settings";
import { prisma } from "@/lib/db";
import { newUid } from "@/lib/uid";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params;
  const sp = request.nextUrl.searchParams;
  const appParams = await getParams();

  switch (action) {
    case "getBlogByLevel": {
      const level = Number(sp.get("level") || 0);
      const currentPage = Math.max(1, Number(sp.get("currentPage") || 1));
      const useSort = sp.get("useSort") === "1";
      const keys = [
        "BLOG_NEW_COUNT",
        "BLOG_FIRST_COUNT",
        "BLOG_SECOND_COUNT",
        "BLOG_THIRD_COUNT",
        "BLOG_FOURTH_COUNT",
      ];
      const pageSize = Number(appParams[keys[level] || "BLOG_NEW_COUNT"] || 10);
      const result = await getBlogPage({
        level,
        currentPage,
        pageSize,
        useSort,
      });

      // 一/二级推荐为空时自动用热门文章填充（与原版一致）
      if ((level === 1 || level === 2) && result.records.length === 0) {
        const hot = await getHotBlogs(Number(appParams.BLOG_HOT_COUNT || 5));
        const firstCount = Number(appParams.BLOG_FIRST_COUNT || 5);
        const secondCount = Number(appParams.BLOG_SECOND_COUNT || 2);
        const first = hot.slice(0, Math.max(0, hot.length - secondCount));
        const second = hot.slice(Math.max(0, hot.length - secondCount));
        result.records = level === 1 ? first : second.slice(-secondCount);
        result.total = result.records.length;
        void firstCount;
      }
      return apiSuccess(result);
    }

    case "getNewBlog":
    case "getBlogBySearch": {
      const currentPage = Math.max(1, Number(sp.get("currentPage") || 1));
      const pageSize = Math.max(
        1,
        Number(sp.get("pageSize") || appParams.BLOG_NEW_COUNT || 10)
      );
      return apiSuccess(await getBlogPage({ currentPage, pageSize }));
    }

    case "getBlogByTime": {
      const currentPage = Math.max(1, Number(sp.get("currentPage") || 1));
      const pageSize = Math.max(
        1,
        Number(sp.get("pageSize") || appParams.BLOG_NEW_COUNT || 10)
      );
      return apiSuccess(
        await getBlogPage({ currentPage, pageSize, orderBy: "createTime" })
      );
    }

    case "getHotBlog":
      return apiSuccess(
        await getHotBlogs(Number(appParams.BLOG_HOT_COUNT || 5))
      );

    case "getHotTag":
      return apiSuccess(
        await getHotTags(Number(appParams.HOT_TAG_COUNT || 20))
      );

    case "getLink":
      return apiSuccess(
        await getLinks(Number(appParams.FRIENDLY_LINK_COUNT || 10))
      );

    case "addLinkCount": {
      const uid = sp.get("uid");
      if (!uid) return apiError("参数不正确");
      await prisma.link
        .update({ where: { uid }, data: { clickCount: { increment: 1 } } })
        .catch(() => undefined);
      return apiSuccess("success");
    }

    case "getWebConfig":
      return apiSuccess(await getWebConfig());

    case "getWebNavbar":
      return apiSuccess(await getNavbars());

    case "recorderVisitPage": {
      const pageName = sp.get("pageName") || "";
      if (!pageName) return apiError("参数不正确");
      const ip =
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
      await prisma.webVisit
        .create({
          data: {
            uid: newUid(),
            behavior: "VISIT_PAGE",
            otherData: pageName,
            ip,
          },
        })
        .catch(() => undefined);
      return apiSuccess("记录成功");
    }

    default:
      return apiError("未知接口");
  }
}
