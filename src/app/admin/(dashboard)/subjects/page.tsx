"use client";

import ResourceManager from "@/components/admin/ResourceManager";

export default function AdminSubjectsPage() {
  return (
    <ResourceManager
      title="专题管理"
      endpoint="/api/admin/subjects"
      fields={[
        { key: "title", label: "专题标题", required: true },
        { key: "coverUrl", label: "封面图片 URL" },
        { key: "summary", label: "专题简介", type: "textarea", full: true },
        { key: "sort", label: "排序", type: "number", defaultValue: "0" },
        {
          key: "status",
          label: "状态",
          type: "select",
          defaultValue: "1",
          options: [
            { label: "启用", value: 1 },
            { label: "禁用", value: 0 },
          ],
        },
        {
          key: "blogUids",
          label: "包含的文章 UID（每行一个，可在文章编辑页复制）",
          type: "textarea",
          full: true,
          placeholder: "一行一个文章 uid",
        },
      ]}
      transform={(form) => ({
        title: form.title,
        coverUrl: form.coverUrl,
        summary: form.summary,
        sort: Number(form.sort || 0),
        status: Number(form.status || 1),
        blogUids: form.blogUids
          .split(/[\s,]+/)
          .map((s) => s.trim())
          .filter(Boolean),
      })}
      prepareEdit={(row) => ({
        title: String(row.title ?? ""),
        coverUrl: String(row.coverUrl ?? ""),
        summary: String(row.summary ?? ""),
        sort: String(row.sort ?? 0),
        status: String(row.status ?? 1),
        blogUids: Array.isArray(row.blogUids)
          ? (row.blogUids as string[]).join("\n")
          : "",
      })}
      columns={[
        { key: "title", label: "专题" },
        { key: "itemCount", label: "文章数" },
        { key: "sort", label: "排序" },
        {
          key: "status",
          label: "状态",
          render: (row) =>
            Number(row.status) === 1 ? (
              <span className="mogu-pill green">启用</span>
            ) : (
              <span className="mogu-pill">禁用</span>
            ),
        },
      ]}
    />
  );
}
