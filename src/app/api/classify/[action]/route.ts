import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/response";
import { getBlogPage, getSorts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params;
  const sp = request.nextUrl.searchParams;

  switch (action) {
    case "getBlogSortList":
      return apiSuccess(await getSorts());

    case "getArticleByBlogSortUid": {
      const blogSortUid = sp.get("blogSortUid");
      if (!blogSortUid) return apiError("传入 BlogSortUid 不能为空");
      const currentPage = Math.max(1, Number(sp.get("currentPage") || 1));
      const pageSize = Math.max(1, Number(sp.get("pageSize") || 10));
      return apiSuccess(
        await getBlogPage({ blogSortUid, currentPage, pageSize })
      );
    }

    default:
      return apiError("未知接口");
  }
}
