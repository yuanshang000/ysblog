import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { apiError, apiSuccess } from "@/lib/response";
import { ADMIN_COOKIE, signAdminToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const userName = String(body.userName || body.username || "").trim();
  const passWord = String(body.passWord || body.password || "");

  if (!userName || !passWord) {
    return apiError("请输入用户名和密码");
  }

  const admin = await prisma.admin.findFirst({ where: { userName } });
  if (!admin || admin.status !== 1) {
    return apiError("用户名或密码错误");
  }

  const ok = await bcrypt.compare(passWord, admin.passWord);
  if (!ok) {
    return apiError("用户名或密码错误");
  }

  const token = await signAdminToken({
    uid: admin.uid,
    userName: admin.userName,
    nickName: admin.nickName || admin.userName,
  });

  await prisma.admin
    .update({
      where: { uid: admin.uid },
      data: { loginCount: { increment: 1 }, lastLoginTime: new Date() },
    })
    .catch(() => undefined);

  const res = apiSuccess({
    uid: admin.uid,
    userName: admin.userName,
    nickName: admin.nickName,
  });
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
