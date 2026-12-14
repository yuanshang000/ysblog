import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/response";
import { getBlogPage, getTags } from "@/lib/queries";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params;
  const sp = request.nextUrl.searchParams;

  switch (action) {
    case "getTagList":
      return apiSuccess(await getTags());

    case "getArticleByTagUid": {
      const tagUid = sp.get("tagUid");
      if (!tagUid) return apiError("传入 TagUid 不能为空");
      const currentPage = Math.max(1, Number(sp.get("currentPage") || 1));
      const pageSize = Math.max(1, Number(sp.get("pageSize") || 10));
      await prisma.tag
        .update({
          where: { uid: tagUid },
          data: { clickCount: { increment: 1 } },
        })
        .catch(() => undefined);
      return apiSuccess(await getBlogPage({ tagUid, currentPage, pageSize }));
    }

    default:
      return apiError("未知接口");
  }
}
