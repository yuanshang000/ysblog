"use client";

import ResourceManager from "@/components/admin/ResourceManager";

export default function AdminTagsPage() {
  return (
    <ResourceManager
      title="标签管理"
      endpoint="/api/admin/tags"
      fields={[
        { key: "content", label: "标签名称", required: true, placeholder: "例如：Next.js" },
        { key: "sort", label: "排序（越大越靠前）", type: "number", defaultValue: "0" },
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
        { key: "content", label: "标签" },
        { key: "clickCount", label: "点击" },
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
