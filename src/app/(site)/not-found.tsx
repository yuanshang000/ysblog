import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container" style={{ marginTop: 120, textAlign: "center" }}>
      <h1 style={{ fontSize: 72, color: "#00a7eb", marginBottom: 10 }}>404</h1>
      <p style={{ color: "#606266", marginBottom: 26 }}>
        页面走丢了，可能已被删除或者地址不正确。
      </p>
      <Link href="/" className="mogu-btn">
        返回首页
      </Link>
    </div>
  );
}
