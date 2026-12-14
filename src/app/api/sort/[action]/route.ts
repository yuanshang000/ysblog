import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/response";
import {
  getArchiveMonths,
  getBlogsByMonth,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params;
  const sp = request.nextUrl.searchParams;

  switch (action) {
    case "getSortList": {
      const months = await getArchiveMonths();
      return apiSuccess(months.map((m) => m.label));
    }

    case "getArticleByMonth": {
      const monthDate = sp.get("monthDate");
      if (!monthDate) return apiError("参数不正确");
      const match = monthDate.match(/^(\d{4})年(\d{1,2})月$/);
      if (!match) return apiError("日期格式应为 yyyy年MM月");
      const month = `${match[1]}-${match[2].padStart(2, "0")}`;
      return apiSuccess(await getBlogsByMonth(month));
    }

    default:
      return apiError("未知接口");
  }
}
