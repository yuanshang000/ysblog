import type { Blog, BlogSort, Prisma, Tag } from "@prisma/client";
import { prisma } from "./db";
import {
  pageResult,
  toBlogDTO,
  type BlogDTO,
  type PageResult,
} from "./dto";
import { getMonthKey, getMonthRange, getYearMonth } from "./date";

export const PUBLISHED: Prisma.BlogWhereInput = {
  status: 1,
  isPublish: "1",
};

export type BlogQuery = {
  currentPage?: number;
  pageSize?: number;
  blogSortUid?: string;
  tagUid?: string;
  author?: string;
  keyword?: string;
  level?: number;
  excludeUid?: string;
  orderBy?: "createTime" | "clickCount" | "sort";
  useSort?: boolean;
  includeContent?: boolean;
};

function normalizePage(value: number | undefined, fallback: number) {
  if (!value || Number.isNaN(value) || value < 1) return fallback;
  return Math.floor(value);
}

function getOrderBy(query: BlogQuery): Prisma.BlogOrderByWithRelationInput[] {
  if (query.useSort) {
    return [{ sort: "desc" }, { createTime: "desc" }];
  }
  if (query.orderBy === "clickCount") return [{ clickCount: "desc" }];
  if (query.orderBy === "sort") return [{ sort: "desc" }, { createTime: "desc" }];
  return [{ createTime: "desc" }];
}

export async function decorateBlogs(blogs: Blog[]): Promise<BlogDTO[]> {
  if (!blogs.length) return [];
  const sortUids = Array.from(
    new Set(blogs.map((b) => b.blogSortUid).filter((v): v is string => !!v))
  );
  const tagUids = Array.from(
    new Set(
      blogs.flatMap((b) =>
        (b.tagUid || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      )
    )
  );
  const [sorts, tags] = await Promise.all([
    sortUids.length
      ? prisma.blogSort.findMany({ where: { uid: { in: sortUids } } })
      : Promise.resolve([] as BlogSort[]),
    tagUids.length
      ? prisma.tag.findMany({ where: { uid: { in: tagUids } } })
      : Promise.resolve([] as Tag[]),
  ]);
  const sortMap = new Map(sorts.map((s) => [s.uid, s]));
  const tagMap = new Map(tags.map((t) => [t.uid, t]));
  return blogs.map((blog) => toBlogDTO(blog, sortMap, tagMap));
}

export async function getBlogPage(query: BlogQuery): Promise<PageResult<BlogDTO>> {
  const currentPage = normalizePage(query.currentPage, 1);
  const pageSize = normalizePage(query.pageSize, 10);

  const where: Prisma.BlogWhereInput = { ...PUBLISHED };
  if (query.blogSortUid) where.blogSortUid = query.blogSortUid;
  if (query.tagUid) where.tagUid = { contains: query.tagUid };
  if (query.author) where.author = query.author;
  if (query.level !== undefined) where.level = query.level;
  if (query.excludeUid) where.uid = { not: query.excludeUid };
  if (query.keyword) {
    const keyword = query.keyword.trim();
    where.OR = [
      { title: { contains: keyword, mode: "insensitive" } },
      { summary: { contains: keyword, mode: "insensitive" } },
    ];
  }

  const findRows = (page: number) =>
    prisma.blog.findMany({
      where,
      orderBy: getOrderBy(query),
      skip: (page - 1) * pageSize,
      take: pageSize,
      omit: query.includeContent ? undefined : { content: true },
    });

  const [total, firstRows] = await Promise.all([
    prisma.blog.count({ where }),
    findRows(currentPage),
  ]);
  const maxPage = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(currentPage, maxPage);
  const rows = firstRows.length || safePage === currentPage
    ? firstRows
    : await findRows(safePage);

  const blogs = rows as Blog[];
  return pageResult(await decorateBlogs(blogs), total, safePage, pageSize);
}

export async function getBlogByOid(oid: number): Promise<BlogDTO | null> {
  if (!Number.isInteger(oid) || oid <= 0) return null;
  const blog = await prisma.blog.findUnique({ where: { oid } });
  if (!blog || blog.status !== 1 || blog.isPublish !== "1") return null;
  const [dto] = await decorateBlogs([blog]);
  return dto ?? null;
}

export async function getBlogByUid(uid: string): Promise<BlogDTO | null> {
  const blog = await prisma.blog.findUnique({ where: { uid } });
  if (!blog || blog.status !== 1 || blog.isPublish !== "1") return null;
  const [dto] = await decorateBlogs([blog]);
  return dto ?? null;
}

export async function getHotBlogs(limit = 5): Promise<BlogDTO[]> {
  const rows = await prisma.blog.findMany({
    where: PUBLISHED,
    orderBy: [{ clickCount: "desc" }],
    take: limit,
    omit: { content: true },
  });
  return decorateBlogs(rows as Blog[]);
}

export async function getRelatedBlogs(blog: BlogDTO, limit = 6): Promise<BlogDTO[]> {
  const tagUids = blog.tagList.map((t) => t.uid);
  const or: Prisma.BlogWhereInput[] = [];
  if (tagUids.length) or.push(...tagUids.map((uid) => ({ tagUid: { contains: uid } })));
  if (blog.blogSortUid) or.push({ blogSortUid: blog.blogSortUid });
  if (!or.length) return [];
  const rows = await prisma.blog.findMany({
    where: { ...PUBLISHED, uid: { not: blog.uid }, OR: or },
    orderBy: [{ createTime: "desc" }],
    take: limit,
    omit: { content: true },
  });
  return decorateBlogs(rows as Blog[]);
}

export async function getSorts(): Promise<BlogSort[]> {
  return prisma.blogSort.findMany({
    where: { status: 1 },
    orderBy: [{ sort: "desc" }, { createTime: "asc" }],
  });
}

export async function getTags(): Promise<Tag[]> {
  return prisma.tag.findMany({
    where: { status: 1 },
    orderBy: [{ sort: "desc" }, { clickCount: "desc" }],
  });
}

export async function getHotTags(limit = 20): Promise<Tag[]> {
  return prisma.tag.findMany({
    where: { status: 1 },
    orderBy: [{ clickCount: "desc" }, { sort: "desc" }],
    take: limit,
  });
}

export async function getSortCounts(): Promise<Record<string, number>> {
  const groups = await prisma.blog.groupBy({
    by: ["blogSortUid"],
    where: PUBLISHED,
    _count: { _all: true },
  });
  return groups.reduce<Record<string, number>>((acc, group) => {
    if (group.blogSortUid) acc[group.blogSortUid] = group._count._all;
    return acc;
  }, {});
}

export async function getTagCounts(): Promise<Record<string, number>> {
  const rows = await prisma.blog.findMany({
    where: PUBLISHED,
    select: { tagUid: true },
  });
  const counts: Record<string, number> = {};
  rows.forEach((row) => {
    (row.tagUid || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((uid) => {
        counts[uid] = (counts[uid] ?? 0) + 1;
      });
  });
  return counts;
}

export async function getAboutAdmin() {
  return (
    (await prisma.admin.findFirst({ where: { userName: "admin" } })) ??
    (await prisma.admin.findFirst({ orderBy: { createTime: "asc" } }))
  );
}

export async function getLinks(limit = 10) {
  return prisma.link.findMany({
    where: { status: 1, linkStatus: 1 },
    orderBy: [{ sort: "desc" }, { createTime: "asc" }],
    take: limit,
  });
}

/** 按 yyyy年MM月 归档 */
export async function getArchiveMonths(): Promise<
  { month: string; label: string; count: number }[]
> {
  const rows = await prisma.blog.findMany({
    where: PUBLISHED,
    select: { createTime: true },
    orderBy: { createTime: "desc" },
  });
  const map = new Map<string, number>();
  rows.forEach((row) => {
    const month = getMonthKey(row.createTime);
    if (month) map.set(month, (map.get(month) ?? 0) + 1);
  });
  return Array.from(map.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([month, count]) => {
      const [y, m] = month.split("-");
      return { month, label: `${y}年${m}月`, count };
    });
}

export async function getBlogsByMonth(month: string): Promise<BlogDTO[]> {
  const range = getMonthRange(month);
  if (!range) return [];
  const [start, end] = range;
  const rows = await prisma.blog.findMany({
    where: { ...PUBLISHED, createTime: { gte: start, lt: end } },
    orderBy: { createTime: "desc" },
    omit: { content: true },
  });
  return decorateBlogs(rows as Blog[]);
}

export type TimelineGroup = {
  year: string;
  months: { month: string; label: string; blogs: BlogDTO[] }[];
};

export async function getTimeline(): Promise<TimelineGroup[]> {
  const rows = await prisma.blog.findMany({
    where: PUBLISHED,
    orderBy: { createTime: "desc" },
    omit: { content: true },
  });
  const blogs = await decorateBlogs(rows as Blog[]);
  const years = new Map<string, Map<string, BlogDTO[]>>();
  blogs.forEach((blog, index) => {
    const { year, month } = getYearMonth(rows[index].createTime);
    if (!year) return;
    if (!years.has(year)) years.set(year, new Map());
    const months = years.get(year)!;
    if (!months.has(month)) months.set(month, []);
    months.get(month)!.push(blog);
  });
  return Array.from(years.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([year, months]) => ({
      year,
      months: Array.from(months.entries())
        .sort((a, b) => b[0].localeCompare(a[0]))
        .map(([month, blogs]) => ({
          month,
          label: `${year}年${month}月`,
          blogs,
        })),
    }));
}

async function incrementTagClick(tagUid: string) {
  await prisma.tag
    .update({ where: { uid: tagUid }, data: { clickCount: { increment: 1 } } })
    .catch(() => undefined);
}

export async function searchBlogs(query: BlogQuery): Promise<PageResult<BlogDTO>> {
  if (query.tagUid) await incrementTagClick(query.tagUid);
  return getBlogPage(query);
}

/* ----------------------------- 专题 ----------------------------- */

export async function getSubjects() {
  return prisma.subject.findMany({
    where: { status: 1 },
    orderBy: [{ sort: "desc" }, { createTime: "desc" }],
  });
}

export async function getSubjectItems(subjectUid: string) {
  const items = await prisma.subjectItem.findMany({
    where: { subjectUid, status: 1 },
    orderBy: { sort: "asc" },
  });
  if (!items.length) return [];
  const blogUids = items.map((i) => i.blogUid);
  const rows = await prisma.blog.findMany({
    where: { ...PUBLISHED, uid: { in: blogUids } },
    omit: { content: true },
  });
  const dtos = await decorateBlogs(rows as Blog[]);
  const map = new Map(dtos.map((b) => [b.uid, b]));
  return items
    .map((i) => map.get(i.blogUid))
    .filter((b): b is BlogDTO => Boolean(b));
}

export async function getAdminByUserName(userName: string) {
  return prisma.admin.findFirst({ where: { userName, status: 1 } });
}
