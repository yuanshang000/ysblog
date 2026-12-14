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
  const navbars = await prisma.webNavbar.findMany({
    orderBy: [{ sort: "asc" }, { createTime: "asc" }],
  });
  return apiSuccess(navbars);
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();
  const body = await request.json().catch(() => ({}));
  const name = str(body.name).trim();
  const url = str(body.url).trim();
  if (!name || !url) return apiError("名称和链接不能为空");

  const navbar = await prisma.webNavbar.create({
    data: {
      uid: newUid(),
      name: name.slice(0, 255),
      url: url.slice(0, 765),
      parentUid: str(body.parentUid) || null,
      icon: str(body.icon) || null,
      summary: str(body.summary) || null,
      navbarLevel: num(body.navbarLevel, 1),
      isShow: num(body.isShow, 1),
      isJumpExternalUrl: num(body.isJumpExternalUrl, 0),
      sort: num(body.sort, 0),
      status: num(body.status, 1),
    },
  });
  return apiSuccess(navbar);
}
