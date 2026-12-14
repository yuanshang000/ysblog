import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { apiSuccess } from "@/lib/response";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return apiSuccess(null);
  const admin = await prisma.admin.findUnique({ where: { uid: session.uid } });
  if (!admin) return apiSuccess(null);
  const { passWord, ...safe } = admin;
  return apiSuccess(safe);
}
