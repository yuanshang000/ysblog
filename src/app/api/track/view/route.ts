import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { apiError, apiSuccess } from "@/lib/response";

export const dynamic = "force-dynamic";

const MAX_AGE = 60 * 60 * 24; // 24 小时

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const uid = typeof body.uid === "string" ? body.uid.trim() : "";
  if (!uid) return apiError("缺少文章 uid");

  const cookieName = `ys_view_${uid}`;
  const seen = request.cookies.get(cookieName)?.value;

  if (!seen) {
    await prisma.blog
      .update({
        where: { uid },
        data: { clickCount: { increment: 1 } },
      })
      .catch(() => undefined);
  }

  const res = apiSuccess(seen ? false : true);
  if (!seen) {
    res.cookies.set(cookieName, "1", {
      maxAge: MAX_AGE,
      path: "/",
      httpOnly: true,
      sameSite: "lax",
    });
  }
  return res;
}
