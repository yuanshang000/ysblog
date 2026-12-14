import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/response";
import { getBlogPage } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params;
  const sp = request.nextUrl.searchParams;
  const currentPage = Math.max(1, Number(sp.get("currentPage") || 1));
  const pageSize = Math.max(1, Number(sp.get("pageSize") || 10));

  switch (action) {
    case "getSearchModel":
      return apiSuccess(0);

    case "sqlSearchBlog": {
      const keywords = (sp.get("keywords") || "").trim();
      if (!keywords) return apiError("关键字不能为空");
      const result = await getBlogPage({
        keyword: keywords,
        currentPage,
        pageSize,
        orderBy: "clickCount",
      });
      // 兼容原版返回结构
      return apiSuccess({
        total: result.total,
        totalPage: result.pages,
        pageSize: result.size,
        currentPage: result.current,
        blogList: result.records,
        records: result.records,
      });
    }

    case "searchBlogByTag": {
      const tagUid = sp.get("tagUid");
      if (!tagUid) return apiError("标签不能为空");
      return apiSuccess(
        await getBlogPage({ tagUid, currentPage, pageSize })
      );
    }

    case "searchBlogBySort": {
      const blogSortUid = sp.get("blogSortUid");
      if (!blogSortUid) return apiError("uid 不能为空");
      return apiSuccess(
        await getBlogPage({ blogSortUid, currentPage, pageSize })
      );
    }

    case "searchBlogByAuthor": {
      const author = sp.get("author");
      if (!author) return apiError("作者不能为空");
      return apiSuccess(
        await getBlogPage({ author, currentPage, pageSize })
      );
    }

    default:
      return apiError("未知接口");
  }
}
