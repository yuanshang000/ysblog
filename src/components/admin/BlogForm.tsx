"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Option = { uid: string; name: string };

const EMPTY = {
  title: "",
  summary: "",
  content: "",
  coverUrl: "",
  blogSortUid: "",
  author: "源殇",
  level: "0",
  isOriginal: "1",
  isPublish: "1",
  type: "0",
  outsideLink: "",
  createTime: "",
  sort: "0",
  copyright: "",
};

export default function BlogForm({ uid }: { uid?: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ ...EMPTY });
  const [tagUids, setTagUids] = useState<string[]>([]);
  const [sorts, setSorts] = useState<Option[]>([]);
  const [tags, setTags] = useState<Option[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const [sortsRes, tagsRes] = await Promise.all([
          fetch("/api/admin/sorts", { cache: "no-store" }),
          fetch("/api/admin/tags", { cache: "no-store" }),
        ]);
        const sortsJson = await sortsRes.json();
        const tagsJson = await tagsRes.json();
        if (cancelled) return;
        if (sortsJson.code === "success") {
          setSorts(
            (sortsJson.data as Array<{ uid: string; sortName: string }>).map(
              (s) => ({ uid: s.uid, name: s.sortName })
            )
          );
        }
        if (tagsJson.code === "success") {
          setTags(
            (tagsJson.data as Array<{ uid: string; content: string }>).map(
              (t) => ({ uid: t.uid, name: t.content })
            )
          );
        }
      } catch {
        if (!cancelled) setError("分类/标签加载失败");
      }

      if (uid) {
        try {
          const res = await fetch(`/api/admin/blogs/${uid}`, {
            cache: "no-store",
          });
          const json = await res.json();
          if (json.code === "success" && json.data) {
            const blog = json.data as Record<string, unknown>;
            setForm({
              title: String(blog.title ?? ""),
              summary: String(blog.summary ?? ""),
              content: String(blog.content ?? ""),
              coverUrl: String(blog.coverUrl ?? ""),
              blogSortUid: String(blog.blogSortUid ?? ""),
              author: String(blog.author ?? ""),
              level: String(blog.level ?? 0),
              isOriginal: String(blog.isOriginal ?? "1"),
              isPublish: String(blog.isPublish ?? "1"),
              type: String(blog.type ?? 0),
              outsideLink: String(blog.outsideLink ?? ""),
              createTime: String(blog.createTime ?? "")
                .replace(" ", "T")
                .slice(0, 16),
              sort: String(blog.sort ?? 0),
              copyright: String(blog.copyright ?? ""),
            });
            const list = (blog.tagList as Array<{ uid: string }> | undefined) ?? [];
            setTagUids(list.map((t) => t.uid));
          } else {
            setError(json.message || "文章加载失败");
          }
        } catch {
          if (!cancelled) setError("文章加载失败");
        }
      }

      if (!cancelled) setLoading(false);
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [uid]);

  function setField(key: keyof typeof EMPTY, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleTag(tagUid: string) {
    setTagUids((prev) =>
      prev.includes(tagUid)
        ? prev.filter((v) => v !== tagUid)
        : [...prev, tagUid]
    );
  }

  async function upload(file: File) {
    setError("");
    const data = new FormData();
    data.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: data });
    const json = await res.json();
    if (json.code === "success") {
      setField("coverUrl", json.data.url);
      setMessage("图片上传成功");
    } else {
      setError(json.message || "上传失败");
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!form.title.trim()) {
      setError("标题不能为空");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        level: Number(form.level),
        sort: Number(form.sort),
        tagUids,
        createTime: form.createTime
          ? form.createTime.replace("T", " ")
          : undefined,
      };
      const res = await fetch(
        uid ? `/api/admin/blogs/${uid}` : "/api/admin/blogs",
        {
          method: uid ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const json = await res.json();
      if (json.code === "success") {
        setMessage(uid ? "保存成功" : "发布成功");
        router.push("/admin/blogs");
        router.refresh();
      } else {
        setError(json.message || "保存失败");
      }
    } catch {
      setError("网络异常，保存失败");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="admin-card">加载中…</div>;
  }

  return (
    <>
      <div className="admin-topbar">
        <h1>{uid ? "编辑文章" : "写文章"}</h1>
        <Link href="/admin/blogs" className="mogu-btn secondary">
          返回列表
        </Link>
      </div>

      <form className="admin-card admin-form" onSubmit={submit}>
        {error && <div className="admin-alert">{error}</div>}
        {message && (
          <div
            className="admin-alert"
            style={{ background: "#f0f9eb", color: "#67c23a" }}
          >
            {message}
          </div>
        )}

        <div className="form-row">
          <div className="form-item" style={{ flex: "1 1 100%" }}>
            <label>标题 *</label>
            <input
              value={form.title}
              onChange={(e) => setField("title", e.target.value)}
              placeholder="文章标题"
            />
          </div>

          <div className="form-item full">
            <label>简介</label>
            <textarea
              value={form.summary}
              onChange={(e) => setField("summary", e.target.value)}
              placeholder="用于列表页和 SEO 描述"
              style={{ minHeight: 80 }}
            />
          </div>

          <div className="form-item">
            <label>作者</label>
            <input
              value={form.author}
              onChange={(e) => setField("author", e.target.value)}
            />
          </div>

          <div className="form-item">
            <label>分类</label>
            <select
              value={form.blogSortUid}
              onChange={(e) => setField("blogSortUid", e.target.value)}
            >
              <option value="">不分类</option>
              {sorts.map((sort) => (
                <option key={sort.uid} value={sort.uid}>
                  {sort.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-item">
            <label>推荐等级</label>
            <select
              value={form.level}
              onChange={(e) => setField("level", e.target.value)}
            >
              <option value="0">普通文章</option>
              <option value="1">一级推荐（首页轮播）</option>
              <option value="2">二级推荐（首页右侧）</option>
              <option value="3">三级推荐（特别推荐）</option>
              <option value="4">四级推荐（推荐文章）</option>
            </select>
          </div>

          <div className="form-item">
            <label>发布状态</label>
            <select
              value={form.isPublish}
              onChange={(e) => setField("isPublish", e.target.value)}
            >
              <option value="1">发布</option>
              <option value="0">草稿</option>
            </select>
          </div>

          <div className="form-item">
            <label>原创 / 转载</label>
            <select
              value={form.isOriginal}
              onChange={(e) => setField("isOriginal", e.target.value)}
            >
              <option value="1">原创</option>
              <option value="0">转载</option>
            </select>
          </div>

          <div className="form-item">
            <label>文章类型</label>
            <select
              value={form.type}
              onChange={(e) => setField("type", e.target.value)}
            >
              <option value="0">普通博客</option>
              <option value="1">外链推广</option>
            </select>
          </div>

          <div className="form-item">
            <label>排序（越大越靠前）</label>
            <input
              type="number"
              value={form.sort}
              onChange={(e) => setField("sort", e.target.value)}
            />
          </div>

          <div className="form-item">
            <label>创建时间</label>
            <input
              type="datetime-local"
              value={form.createTime}
              onChange={(e) => setField("createTime", e.target.value)}
            />
          </div>

          <div className="form-item full">
            <label>外链地址（文章类型为“外链推广”时使用）</label>
            <input
              value={form.outsideLink}
              onChange={(e) => setField("outsideLink", e.target.value)}
              placeholder="https://"
            />
          </div>

          <div className="form-item full">
            <label>封面图片 URL</label>
            <input
              value={form.coverUrl}
              onChange={(e) => setField("coverUrl", e.target.value)}
              placeholder="https://... 或点击下方上传"
            />
            <div className="hint">
              可直接填写图片地址；配置了 Vercel Blob 后也可以上传。
            </div>
            <input
              type="file"
              accept="image/*"
              style={{ marginTop: 8 }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) upload(file);
              }}
            />
            {form.coverUrl && (
              <img
                src={form.coverUrl}
                alt="封面预览"
                style={{
                  marginTop: 10,
                  maxWidth: 240,
                  borderRadius: 4,
                  border: "1px solid #eee",
                }}
              />
            )}
          </div>

          <div className="form-item full">
            <label>标签</label>
            <div className="admin-checkbox-list">
              {tags.map((tag) => (
                <label key={tag.uid}>
                  <input
                    type="checkbox"
                    checked={tagUids.includes(tag.uid)}
                    onChange={() => toggleTag(tag.uid)}
                  />
                  {tag.name}
                </label>
              ))}
              {tags.length === 0 && (
                <span style={{ color: "#909399", fontSize: 13 }}>
                  还没有标签，请先到标签管理中创建
                </span>
              )}
            </div>
          </div>

          <div className="form-item full">
            <label>正文（支持 Markdown 或 HTML）</label>
            <textarea
              value={form.content}
              onChange={(e) => setField("content", e.target.value)}
              placeholder={"# 标题\n\n正文内容…\n\n```java\nSystem.out.println(\"Hello\");\n```"}
              style={{ minHeight: 520, fontFamily: "Consolas, Monaco, monospace" }}
            />
            <div className="hint">
              包含 HTML 标签时按富文本渲染，否则按 Markdown 渲染；保存前会自动做 XSS 过滤。
            </div>
          </div>

          <div className="form-item full">
            <label>版权声明</label>
            <textarea
              value={form.copyright}
              onChange={(e) => setField("copyright", e.target.value)}
              placeholder="留空则使用默认版权声明"
              style={{ minHeight: 80 }}
            />
          </div>
        </div>

        <div className="admin-form-actions">
          <button type="submit" className="mogu-btn" disabled={saving}>
            {saving ? "保存中…" : uid ? "保存修改" : "发布文章"}
          </button>
          {uid && (
            <Link href="/admin/blogs" className="mogu-btn secondary">
              取消
            </Link>
          )}
        </div>
      </form>
    </>
  );
}
