"use client";

import ResourceManager from "@/components/admin/ResourceManager";

export default function AdminLinksPage() {
  return (
    <ResourceManager
      title="友链管理"
      endpoint="/api/admin/links"
      fields={[
        { key: "title", label: "网站名称", required: true },
        { key: "url", label: "网站地址", required: true, placeholder: "https://" },
        { key: "summary", label: "介绍", type: "textarea", full: true },
        { key: "email", label: "站长邮箱" },
        { key: "sort", label: "排序", type: "number", defaultValue: "0" },
        {
          key: "linkStatus",
          label: "友链状态",
          type: "select",
          defaultValue: "1",
          options: [
            { label: "申请中", value: 0 },
            { label: "已上线", value: 1 },
            { label: "已下架", value: 2 },
          ],
        },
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
      ]}
      columns={[
        { key: "title", label: "名称" },
        {
          key: "url",
          label: "地址",
          render: (row) => (
            <a href={String(row.url)} target="_blank" rel="noopener noreferrer">
              {String(row.url).slice(0, 40)}
            </a>
          ),
        },
        { key: "clickCount", label: "点击" },
        {
          key: "linkStatus",
          label: "友链状态",
          render: (row) => {
            const v = Number(row.linkStatus);
            if (v === 1) return <span className="mogu-pill green">已上线</span>;
            if (v === 2) return <span className="mogu-pill">已下架</span>;
            return <span className="mogu-pill orange">申请中</span>;
          },
        },
      ]}
    />
  );
}
