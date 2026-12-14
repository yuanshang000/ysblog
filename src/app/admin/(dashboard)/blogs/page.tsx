"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type BlogRow = {
  uid: string;
  oid: number;
  title: string;
  blogSortName: string;
  level: number;
  isPublish: string;
  clickCount: number;
  createTime: string;
};

export default function AdminBlogsPage() {
  const [rows, setRows] = useState<BlogRow[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        currentPage: String(page),
        pageSize: "20",
      });
      if (keyword.trim()) params.set("keyword", keyword.trim());
      const res = await fetch(`/api/admin/blogs?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (json.code === "success") {
        setRows(json.data.records || []);
        setTotal(json.data.total || 0);
        setPages(json.data.pages || 0);
      }
    } finally {
      setLoading(false);
    }
  }, [page, keyword]);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(uid: string) {
    if (!window.confirm("确定删除这篇文章吗？此操作不可恢复。")) return;
    await fetch(`/api/admin/blogs/${uid}`, { method: "DELETE" });
    load();
  }

  return (
    <>
      <div className="admin-topbar">
        <h1>文章管理</h1>
        <Link href="/admin/blogs/new" className="mogu-btn">
          + 写文章
        </Link>
      </div>

      <div className="admin-card">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            load();
          }}
          style={{ display: "flex", gap: 10, flexWrap: "wrap" }}
        >
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索标题或简介"
            style={{
              flex: 1,
              minWidth: 220,
              border: "1px solid #dcdfe6",
              borderRadius: 4,
              padding: "9px 11px",
            }}
          />
          <button type="submit" className="mogu-btn">
            搜索
          </button>
          <span style={{ alignSelf: "center", color: "#909399", fontSize: 13 }}>
            共 {total} 篇
          </span>
        </form>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>标题</th>
                <th>分类</th>
                <th>推荐等级</th>
                <th>状态</th>
                <th>阅读</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.uid}>
                  <td style={{ maxWidth: 360 }}>{row.title}</td>
                  <td>{row.blogSortName || "-"}</td>
                  <td>{row.level}</td>
                  <td>
                    {row.isPublish === "1" ? (
                      <span className="mogu-pill green">已发布</span>
                    ) : (
                      <span className="mogu-pill">草稿</span>
                    )}
                  </td>
                  <td>{row.clickCount}</td>
                  <td>{row.createTime}</td>
                  <td className="actions">
                    <Link
                      href={`/admin/blogs/${row.uid}/edit`}
                      className="mogu-btn secondary"
                      style={{ padding: "5px 12px", fontSize: 13 }}
                    >
                      编辑
                    </Link>
                    <Link
                      href={`/info/${row.oid}`}
                      target="_blank"
                      className="mogu-btn secondary"
                      style={{ padding: "5px 12px", fontSize: 13 }}
                    >
                      查看
                    </Link>
                    <button
                      type="button"
                      className="mogu-btn danger"
                      style={{ padding: "5px 12px", fontSize: 13 }}
                      onClick={() => remove(row.uid)}
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && rows.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ color: "#909399" }}>
                    还没有文章
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 14 }}>
          <button
            type="button"
            className="mogu-btn secondary"
            disabled={page <= 1}
            onClick={() => setPage((v) => Math.max(1, v - 1))}
          >
            上一页
          </button>
          <span style={{ alignSelf: "center", color: "#606266", fontSize: 13 }}>
            {page} / {Math.max(1, pages)}
          </span>
          <button
            type="button"
            className="mogu-btn secondary"
            disabled={page >= pages}
            onClick={() => setPage((v) => v + 1)}
          >
            下一页
          </button>
        </div>
      </div>
    </>
  );
}
