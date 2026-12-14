import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { getArchiveMonths } from "@/lib/queries";

export const dynamic = "force-dynamic";

function baseUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/$/,
    ""
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = baseUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/list",
    "/classify",
    "/tag",
    "/sort",
    "/time",
    "/subject",
    "/share",
    "/life",
    "/about",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  try {
    const [blogs, sorts, tags, months, subjects] = await Promise.all([
      prisma.blog.findMany({
        where: { status: 1, isPublish: "1" },
        select: { oid: true, updateTime: true },
        orderBy: { createTime: "desc" },
        take: 1000,
      }),
      prisma.blogSort.findMany({ where: { status: 1 } }),
      prisma.tag.findMany({ where: { status: 1 } }),
      getArchiveMonths(),
      prisma.subject.findMany({ where: { status: 1 } }),
    ]);

    return [
      ...staticRoutes,
      ...blogs.map((blog) => ({
        url: `${base}/info/${blog.oid}`,
        lastModified: blog.updateTime,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
      ...sorts.map((sort) => ({
        url: `${base}/classify/${sort.uid}`,
        lastModified: sort.updateTime,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
      ...tags.map((tag) => ({
        url: `${base}/tag/${tag.uid}`,
        lastModified: tag.updateTime,
        changeFrequency: "weekly" as const,
        priority: 0.5,
      })),
      ...months.map((month) => ({
        url: `${base}/sort/${month.month}`,
        lastModified: now,
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
      ...subjects.map((subject) => ({
        url: `${base}/subject/${subject.uid}`,
        lastModified: subject.updateTime,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
