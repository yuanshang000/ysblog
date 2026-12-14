import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { apiError, apiSuccess, apiUnauthorized } from "@/lib/response";
import { newUid } from "@/lib/uid";

export const dynamic = "force-dynamic";

function str(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function num(value: unknown, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();
  const tags = await prisma.tag.findMany({
    orderBy: [{ sort: "desc" }, { clickCount: "desc" }],
  });
  return apiSuccess(tags);
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();
  const body = await request.json().catch(() => ({}));
  const content = str(body.content).trim();
  if (!content) return apiError("标签名称不能为空");
  const tag = await prisma.tag.create({
    data: {
      uid: newUid(),
      content: content.slice(0, 1000),
      sort: num(body.sort, 0),
      status: num(body.status, 1),
    },
  });
  return apiSuccess(tag);
}
