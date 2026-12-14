"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [userName, setUserName] = useState("admin");
  const [passWord, setPassWord] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userName, passWord }),
      });
      const json = await res.json();
      if (json.code === "success") {
        router.push("/admin");
        router.refresh();
      } else {
        setError(json.message || "登录失败");
      }
    } catch {
      setError("网络异常，请稍后再试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-page">
      <form className="admin-login-card" onSubmit={submit}>
        <h1>源殇博客 · 管理后台</h1>
        <p>使用管理员账号登录以管理文章与站点设置</p>
        {error && <div className="admin-alert">{error}</div>}
        <div className="form-item">
          <label>用户名</label>
          <input
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            autoComplete="username"
            placeholder="admin"
          />
        </div>
        <div className="form-item">
          <label>密码</label>
          <input
            type="password"
            value={passWord}
            onChange={(e) => setPassWord(e.target.value)}
            autoComplete="current-password"
            placeholder="请输入密码"
          />
        </div>
        <button
          type="submit"
          className="mogu-btn"
          style={{ width: "100%", padding: "11px 0" }}
          disabled={loading}
        >
          {loading ? "登录中…" : "登录"}
        </button>
      </form>
    </div>
  );
}
