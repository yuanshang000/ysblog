"use client";

import { useEffect, useState } from "react";

type Tab = "web" | "params" | "profile" | "password";

const PARAM_FIELDS: { key: string; label: string; fallback: string }[] = [
  { key: "BLOG_NEW_COUNT", label: "首页每次加载文章数", fallback: "10" },
  { key: "BLOG_FIRST_COUNT", label: "一级推荐数量", fallback: "5" },
  { key: "BLOG_SECOND_COUNT", label: "二级推荐数量", fallback: "2" },
  { key: "BLOG_THIRD_COUNT", label: "三级推荐数量", fallback: "3" },
  { key: "BLOG_FOURTH_COUNT", label: "四级推荐数量", fallback: "5" },
  { key: "BLOG_HOT_COUNT", label: "点击排行数量", fallback: "5" },
  { key: "HOT_TAG_COUNT", label: "标签云数量", fallback: "20" },
  { key: "FRIENDLY_LINK_COUNT", label: "友情链接数量", fallback: "10" },
];

export default function SettingsManager() {
  const [tab, setTab] = useState<Tab>("web");
  const [web, setWeb] = useState<Record<string, string>>({});
  const [params, setParams] = useState<Record<string, string>>({});
  const [profile, setProfile] = useState<Record<string, string>>({});
  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      const json = await res.json();
      if (json.code !== "success") {
        setError(json.message || "加载失败");
        return;
      }
      const data = json.data || {};
      const webConfig = data.webConfig || {};
      const paramMap = data.params || {};
      const admin = data.admin || {};

      const webState: Record<string, string> = {};
      [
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
      ].forEach((key) => {
        webState[key] = String(webConfig[key] ?? "");
      });
      setWeb(webState);

      const paramsState: Record<string, string> = {};
      PARAM_FIELDS.forEach((f) => {
        paramsState[f.key] = String(paramMap[f.key] ?? f.fallback);
      });
      setParams(paramsState);

      const profileState: Record<string, string> = {};
      [
        "nickName",
        "avatar",
        "occupation",
        "summary",
        "personResume",
        "email",
        "github",
        "gitee",
        "qqNumber",
        "weChat",
      ].forEach((key) => {
        profileState[key] = String(admin[key] ?? "");
      });
      setProfile(profileState);
      setError("");
    } catch {
      setError("网络异常，加载失败");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function setIn(
    setter: React.Dispatch<React.SetStateAction<Record<string, string>>>,
    key: string,
    value: string
  ) {
    setter((prev) => ({ ...prev, [key]: value }));
  }

  async function save(section: Tab) {
    setSaving(true);
    setError("");
    setMessage("");
    const payload =
      section === "web"
        ? web
        : section === "params"
        ? params
        : profile;
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, data: payload }),
      });
      const json = await res.json();
      if (json.code === "success") {
        setMessage("保存成功");
        await load();
      } else {
        setError(json.message || "保存失败");
      }
    } catch {
      setError("网络异常，保存失败");
    } finally {
      setSaving(false);
    }
  }

  async function uploadImage(
    file: File,
    setter: React.Dispatch<React.SetStateAction<Record<string, string>>>,
    key: string
  ) {
    setError("");
    const data = new FormData();
    data.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: data });
    const json = await res.json();
    if (json.code === "success") {
      setIn(setter, key, json.data.url);
      setMessage("图片上传成功，保存后生效");
    } else {
      setError(json.message || "上传失败");
    }
  }

  if (loading) return <div className="admin-card">加载中…</div>;

  return (
    <>
      <div className="admin-topbar">
        <h1>站点设置</h1>
      </div>

      {error && <div className="admin-alert">{error}</div>}
      {message && (
        <div
          className="admin-alert"
          style={{ background: "#f0f9eb", color: "#67c23a" }}
        >
          {message}
        </div>
      )}

      <div className="admin-card">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {(
            [
              ["web", "站点信息"],
              ["params", "参数设置"],
              ["profile", "关于我"],
              ["password", "修改密码"],
            ] as [Tab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={tab === key ? "mogu-btn" : "mogu-btn secondary"}
              onClick={() => {
                setTab(key);
                setMessage("");
                setError("");
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "web" && (
        <form
          className="admin-card admin-form"
          onSubmit={(e) => {
            e.preventDefault();
            save("web");
          }}
        >
          <h2>站点信息</h2>
          <div className="form-row">
            <div className="form-item">
              <label>网站名称</label>
              <input
                value={web.name || ""}
                onChange={(e) => setIn(setWeb, "name", e.target.value)}
              />
            </div>
            <div className="form-item">
              <label>浏览器标题</label>
              <input
                value={web.title || ""}
                onChange={(e) => setIn(setWeb, "title", e.target.value)}
              />
            </div>
            <div className="form-item full">
              <label>站点简介</label>
              <textarea
                value={web.summary || ""}
                onChange={(e) => setIn(setWeb, "summary", e.target.value)}
                style={{ minHeight: 80 }}
              />
            </div>
            <div className="form-item">
              <label>关键词（SEO）</label>
              <input
                value={web.keyword || ""}
                onChange={(e) => setIn(setWeb, "keyword", e.target.value)}
              />
            </div>
            <div className="form-item">
              <label>作者</label>
              <input
                value={web.author || ""}
                onChange={(e) => setIn(setWeb, "author", e.target.value)}
              />
            </div>
            <div className="form-item">
              <label>备案号</label>
              <input
                value={web.recordNum || ""}
                onChange={(e) => setIn(setWeb, "recordNum", e.target.value)}
              />
            </div>
            <div className="form-item">
              <label>Logo 地址</label>
              <input
                value={web.logo || ""}
                onChange={(e) => setIn(setWeb, "logo", e.target.value)}
              />
              <input
                type="file"
                accept="image/*"
                style={{ marginTop: 8 }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadImage(file, setWeb, "logo");
                }}
              />
            </div>
            <div className="form-item">
              <label>Github</label>
              <input
                value={web.github || ""}
                onChange={(e) => setIn(setWeb, "github", e.target.value)}
              />
            </div>
            <div className="form-item">
              <label>Gitee</label>
              <input
                value={web.gitee || ""}
                onChange={(e) => setIn(setWeb, "gitee", e.target.value)}
              />
            </div>
            <div className="form-item">
              <label>QQ 号</label>
              <input
                value={web.qqNumber || ""}
                onChange={(e) => setIn(setWeb, "qqNumber", e.target.value)}
              />
            </div>
            <div className="form-item">
              <label>QQ 群</label>
              <input
                value={web.qqGroup || ""}
                onChange={(e) => setIn(setWeb, "qqGroup", e.target.value)}
              />
            </div>
            <div className="form-item">
              <label>微信号</label>
              <input
                value={web.weChat || ""}
                onChange={(e) => setIn(setWeb, "weChat", e.target.value)}
              />
            </div>
            <div className="form-item">
              <label>邮箱</label>
              <input
                value={web.email || ""}
                onChange={(e) => setIn(setWeb, "email", e.target.value)}
              />
            </div>
            <div className="form-item full">
              <label>前端显示的联系方式</label>
              <input
                value={web.showList || ""}
                onChange={(e) => setIn(setWeb, "showList", e.target.value)}
                placeholder="qqGroup,qq,email,weChat,github,gitee"
              />
              <div className="hint">
                逗号分隔，可选值：qqGroup、qq、email、weChat、github、gitee；留空表示全部显示。
              </div>
            </div>
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="mogu-btn" disabled={saving}>
              {saving ? "保存中…" : "保存站点信息"}
            </button>
          </div>
        </form>
      )}

      {tab === "params" && (
        <form
          className="admin-card admin-form"
          onSubmit={(e) => {
            e.preventDefault();
            save("params");
          }}
        >
          <h2>参数设置</h2>
          <div className="form-row">
            {PARAM_FIELDS.map((field) => (
              <div className="form-item" key={field.key}>
                <label>{field.label}</label>
                <input
                  type="number"
                  value={params[field.key] ?? field.fallback}
                  onChange={(e) => setIn(setParams, field.key, e.target.value)}
                />
                <div className="hint">{field.key}</div>
              </div>
            ))}
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="mogu-btn" disabled={saving}>
              {saving ? "保存中…" : "保存参数"}
            </button>
          </div>
        </form>
      )}

      {tab === "profile" && (
        <form
          className="admin-card admin-form"
          onSubmit={(e) => {
            e.preventDefault();
            save("profile");
          }}
        >
          <h2>关于我</h2>
          <div className="form-row">
            <div className="form-item">
              <label>昵称</label>
              <input
                value={profile.nickName || ""}
                onChange={(e) => setIn(setProfile, "nickName", e.target.value)}
              />
            </div>
            <div className="form-item">
              <label>职业</label>
              <input
                value={profile.occupation || ""}
                onChange={(e) =>
                  setIn(setProfile, "occupation", e.target.value)
                }
              />
            </div>
            <div className="form-item">
              <label>头像地址</label>
              <input
                value={profile.avatar || ""}
                onChange={(e) => setIn(setProfile, "avatar", e.target.value)}
              />
              <input
                type="file"
                accept="image/*"
                style={{ marginTop: 8 }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadImage(file, setProfile, "avatar");
                }}
              />
              {profile.avatar && (
                <img
                  src={profile.avatar}
                  alt="头像预览"
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: "50%",
                    objectFit: "cover",
                    marginTop: 10,
                  }}
                />
              )}
            </div>
            <div className="form-item">
              <label>邮箱</label>
              <input
                value={profile.email || ""}
                onChange={(e) => setIn(setProfile, "email", e.target.value)}
              />
            </div>
            <div className="form-item">
              <label>Github</label>
              <input
                value={profile.github || ""}
                onChange={(e) => setIn(setProfile, "github", e.target.value)}
              />
            </div>
            <div className="form-item">
              <label>Gitee</label>
              <input
                value={profile.gitee || ""}
                onChange={(e) => setIn(setProfile, "gitee", e.target.value)}
              />
            </div>
            <div className="form-item">
              <label>QQ</label>
              <input
                value={profile.qqNumber || ""}
                onChange={(e) => setIn(setProfile, "qqNumber", e.target.value)}
              />
            </div>
            <div className="form-item">
              <label>微信</label>
              <input
                value={profile.weChat || ""}
                onChange={(e) => setIn(setProfile, "weChat", e.target.value)}
              />
            </div>
            <div className="form-item full">
              <label>个人简介</label>
              <textarea
                value={profile.summary || ""}
                onChange={(e) => setIn(setProfile, "summary", e.target.value)}
                style={{ minHeight: 80 }}
              />
            </div>
            <div className="form-item full">
              <label>关于我页面正文（支持 Markdown / HTML）</label>
              <textarea
                value={profile.personResume || ""}
                onChange={(e) =>
                  setIn(setProfile, "personResume", e.target.value)
                }
                style={{ minHeight: 360, fontFamily: "Consolas, Monaco, monospace" }}
              />
            </div>
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="mogu-btn" disabled={saving}>
              {saving ? "保存中…" : "保存关于我"}
            </button>
          </div>
        </form>
      )}

      {tab === "password" && (
        <form
          className="admin-card admin-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            setMessage("");
            if (passwords.next !== passwords.confirm) {
              setError("两次输入的新密码不一致");
              return;
            }
            if (passwords.next.length < 6) {
              setError("新密码至少 6 位");
              return;
            }
            setSaving(true);
            try {
              const res = await fetch("/api/admin/password", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  currentPassword: passwords.current,
                  newPassword: passwords.next,
                }),
              });
              const json = await res.json();
              if (json.code === "success") {
                setMessage("密码修改成功，下次登录请使用新密码");
                setPasswords({ current: "", next: "", confirm: "" });
              } else {
                setError(json.message || "修改失败");
              }
            } catch {
              setError("网络异常，修改失败");
            } finally {
              setSaving(false);
            }
          }}
        >
          <h2>修改管理员密码</h2>
          <div className="form-row">
            <div className="form-item">
              <label>当前密码</label>
              <input
                type="password"
                value={passwords.current}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, current: e.target.value }))
                }
                autoComplete="current-password"
              />
            </div>
            <div className="form-item">
              <label>新密码（至少 6 位）</label>
              <input
                type="password"
                value={passwords.next}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, next: e.target.value }))
                }
                autoComplete="new-password"
              />
            </div>
            <div className="form-item">
              <label>确认新密码</label>
              <input
                type="password"
                value={passwords.confirm}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, confirm: e.target.value }))
                }
                autoComplete="new-password"
              />
            </div>
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="mogu-btn" disabled={saving}>
              {saving ? "保存中…" : "保存新密码"}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
