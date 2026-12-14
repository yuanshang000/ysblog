import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { apiError, apiSuccess, apiUnauthorized } from "@/lib/response";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();

  const body = await request.json().catch(() => ({}));
  const currentPassword = String(body.currentPassword || "");
  const newPassword = String(body.newPassword || "");

  if (newPassword.length < 6) return apiError("新密码至少 6 位");
  if (newPassword.length > 64) return apiError("新密码过长");

  const admin = await prisma.admin.findUnique({ where: { uid: session.uid } });
  if (!admin) return apiError("管理员不存在");

  const ok = await bcrypt.compare(currentPassword, admin.passWord);
  if (!ok) return apiError("当前密码不正确");

  await prisma.admin.update({
    where: { uid: admin.uid },
    data: { passWord: await bcrypt.hash(newPassword, 10) },
  });

  return apiSuccess(true);
}
