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
  const [subjects, groups, items] = await Promise.all([
    prisma.subject.findMany({
      orderBy: [{ sort: "desc" }, { createTime: "desc" }],
    }),
    prisma.subjectItem.groupBy({
      by: ["subjectUid"],
      _count: { _all: true },
    }),
    prisma.subjectItem.findMany({
      orderBy: { sort: "asc" },
      select: { subjectUid: true, blogUid: true },
    }),
  ]);
  const countMap = new Map(
    groups.map((g) => [g.subjectUid, g._count._all])
  );
  const itemMap = new Map<string, string[]>();
  items.forEach((item) => {
    if (!itemMap.has(item.subjectUid)) itemMap.set(item.subjectUid, []);
    itemMap.get(item.subjectUid)!.push(item.blogUid);
  });
  return apiSuccess(
    subjects.map((s) => ({
      ...s,
      itemCount: countMap.get(s.uid) ?? 0,
      blogUids: itemMap.get(s.uid) ?? [],
    }))
  );
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return apiUnauthorized();
  const body = await request.json().catch(() => ({}));
  const title = str(body.title).trim();
  if (!title) return apiError("专题标题不能为空");

  const subject = await prisma.subject.create({
    data: {
      uid: newUid(),
      title: title.slice(0, 255),
      summary: str(body.summary).slice(0, 500) || null,
      coverUrl: str(body.coverUrl) || null,
      sort: num(body.sort, 0),
      status: num(body.status, 1),
    },
  });

  const blogUids: string[] = Array.isArray(body.blogUids)
    ? body.blogUids.filter((v: unknown): v is string => typeof v === "string")
    : [];
  if (blogUids.length) {
    await prisma.subjectItem.createMany({
      data: blogUids.map((blogUid, index) => ({
        uid: newUid(),
        subjectUid: subject.uid,
        blogUid,
        sort: index,
        status: 1,
      })),
    });
  }

  return apiSuccess(subject);
}
