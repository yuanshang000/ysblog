import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { apiError, apiSuccess, apiUnauthorized } from "@/lib/response";
import { newUid } from "@/lib/uid";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();

  const [webConfig, params, admin] = await Promise.all([
    prisma.webConfig.findFirst({ where: { status: 1 } }),
    prisma.sysParams.findMany({
      where: { status: 1 },
      orderBy: { paramsKey: "asc" },
    }),
    prisma.admin.findUnique({ where: { uid: session.uid } }),
  ]);

  const paramMap: Record<string, string> = {};
  params.forEach((p) => {
    paramMap[p.paramsKey] = p.paramsValue || "";
  });

  let safeAdmin: Record<string, unknown> | null = null;
  if (admin) {
    const { passWord, ...rest } = admin;
    safeAdmin = rest;
  }

  return apiSuccess({
    webConfig,
    params: paramMap,
    admin: safeAdmin,
  });
}

const WEB_TEXT = [
  "name",
  "title",
  "summary",
  "keyword",
  "author",
  "recordNum",
  "logo",
  "github",
  "gitee",
  "qqNumber",
  "qqGroup",
  "weChat",
  "email",
  "showList",
] as const;

const PROFILE_TEXT = [
  "nickName",
  "avatar",
  "occupation",
  "summary",
  "personResume",
  "email",
  "qqNumber",
  "weChat",
  "github",
  "gitee",
] as const;

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();

  const body = await request.json().catch(() => ({}));
  const section = typeof body.section === "string" ? body.section : "";
  const data =
    body.data && typeof body.data === "object"
      ? (body.data as Record<string, unknown>)
      : {};

  if (section === "web") {
    const payload: Record<string, unknown> = {};
    WEB_TEXT.forEach((key) => {
      if (key in data) payload[key] = String(data[key] ?? "").slice(0, 2000);
    });
    if ("status" in data) payload.status = Number(data.status) || 0;

    const existing = await prisma.webConfig.findFirst();
    if (existing) {
      const row = await prisma.webConfig.update({
        where: { uid: existing.uid },
        data: payload as Prisma.WebConfigUpdateInput,
      });
      return apiSuccess(row);
    }
    const row = await prisma.webConfig.create({
      data: {
        ...(payload as Prisma.WebConfigCreateInput),
        uid: newUid(),
        name: String(payload.name || "源殇博客"),
      },
    });
    return apiSuccess(row);
  }

  if (section === "params") {
    const entries = Object.entries(data).filter(
      ([key]) => key.trim().length > 0
    );
    if (!entries.length) return apiError("没有需要保存的参数");
    for (const [key, value] of entries) {
      await prisma.sysParams.upsert({
        where: { paramsKey: key },
        update: { paramsValue: String(value ?? "").slice(0, 255), status: 1 },
        create: {
          uid: newUid(),
          paramsType: "1",
          paramsName: key,
          paramsKey: key,
          paramsValue: String(value ?? "").slice(0, 255),
          status: 1,
        },
      });
    }
    return apiSuccess(true);
  }

  if (section === "profile") {
    const payload: Record<string, unknown> = {};
    PROFILE_TEXT.forEach((key) => {
      if (key in data) payload[key] = String(data[key] ?? "").slice(0, 5000);
    });
    const admin = await prisma.admin.update({
      where: { uid: session.uid },
      data: payload as Prisma.AdminUpdateInput,
    });
    const { passWord, ...safe } = admin;
    return apiSuccess(safe);
  }

  return apiError("未知的设置分组");
}
