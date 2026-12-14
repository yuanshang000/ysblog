"use client";

import Link from "next/link";

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container" style={{ marginTop: 100, textAlign: "center" }}>
      <h1 style={{ fontSize: 28, marginBottom: 16 }}>页面加载失败</h1>
      <p style={{ color: "#909399", marginBottom: 12 }}>
        常见原因：数据库尚未初始化，或 DATABASE_URL 配置不正确。
      </p>
      <p style={{ color: "#909399", fontSize: 13, marginBottom: 24 }}>
        本地请运行 <code>npm run db:push</code> 和{" "}
        <code>npm run db:seed</code>；Vercel 上请检查环境变量与数据库连接。
      </p>
      <p style={{ color: "#c0c4cc", fontSize: 12, marginBottom: 24 }}>
        {error.message}
      </p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <button type="button" className="mogu-btn" onClick={() => reset()}>
          重试
        </button>
        <Link href="/" className="mogu-btn secondary">
          返回首页
        </Link>
      </div>
    </div>
  );
}
