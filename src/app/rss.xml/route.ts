import { prisma } from "@/lib/db";
import { stripHtml } from "@/lib/content";
import { getWebConfig } from "@/lib/settings";

export const dynamic = "force-dynamic";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const base = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const [config, blogs] = await Promise.all([
    getWebConfig(),
    prisma.blog.findMany({
      where: { status: 1, isPublish: "1" },
      orderBy: { createTime: "desc" },
      take: 20,
      omit: { content: true },
    }),
  ]);

  const items = blogs
    .map((blog) => {
      const link = `${base}/info/${blog.oid}`;
      const description = escapeXml(stripHtml(blog.summary || "", 220));
      return `    <item>
      <title>${escapeXml(blog.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <pubDate>${blog.createTime.toUTCString()}</pubDate>
      <description>${description}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(config.name || "源殇博客")}</title>
    <link>${base}</link>
    <description>${escapeXml(config.summary || "")}</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600",
    },
  });
}
