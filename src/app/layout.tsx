import type { Metadata, Viewport } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";
import { getWebConfig } from "@/lib/settings";

// 站点配置、导航等来自数据库，统一按请求动态渲染
export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export async function generateMetadata(): Promise<Metadata> {
  const config = await getWebConfig();
  const title = config.title || config.name || "源殇博客";
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    title: {
      default: title,
      template: `%s - ${config.name}`,
    },
    description: config.summary || "",
    keywords: config.keyword || "",
    authors: [{ name: config.author || config.name }],
    openGraph: {
      title,
      description: config.summary || "",
      siteName: config.name,
      type: "website",
      locale: "zh_CN",
    },
    icons: { icon: config.logo || "/logo.svg" },
  };
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="stylesheet" href="/static/iconfont/iconfont.css" />
        <link rel="stylesheet" href="/static/index.css" />
        <link rel="stylesheet" href="/static/ckeditor.css" />
        <link
          rel="stylesheet"
          href="/static/highlight/styles/zenburn.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
