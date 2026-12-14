"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const items = [
  { href: "/admin", label: "仪表盘", icon: "▦" },
  { href: "/admin/blogs", label: "文章管理", icon: "✎" },
  { href: "/admin/sorts", label: "分类管理", icon: "▤" },
  { href: "/admin/tags", label: "标签管理", icon: "◇" },
  { href: "/admin/links", label: "友链管理", icon: "↗" },
  { href: "/admin/subjects", label: "专题管理", icon: "▣" },
  { href: "/admin/navbars", label: "导航管理", icon: "☰" },
  { href: "/admin/settings", label: "站点设置", icon: "⚙" },
];

export default function AdminSidebar({
  nickName,
  userName,
}: {
  nickName: string;
  userName: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        源殇博客
        <small>{nickName || userName} · 管理后台</small>
      </div>
      <nav>
        {items.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={active ? "active" : ""}
            >
              <span aria-hidden>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div style={{ padding: "18px 22px", marginTop: 16 }}>
        <Link
          href="/"
          target="_blank"
          style={{ color: "#8b98a5", fontSize: 13, display: "block", marginBottom: 12 }}
        >
          查看站点 ↗
        </Link>
        <button
          type="button"
          onClick={logout}
          style={{
            background: "none",
            border: "1px solid rgba(255,255,255,0.2)",
            color: "#c9d1d9",
            borderRadius: 4,
            padding: "7px 14px",
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          退出登录
        </button>
      </div>
    </aside>
  );
}
