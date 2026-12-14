"use client";

import ResourceManager from "@/components/admin/ResourceManager";

export default function AdminSortsPage() {
  return (
    <ResourceManager
      title="分类管理"
      endpoint="/api/admin/sorts"
      fields={[
        { key: "sortName", label: "分类名称", required: true, placeholder: "例如：技术分享" },
        { key: "content", label: "分类简介", type: "textarea", full: true },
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
        { key: "sortName", label: "名称" },
        { key: "content", label: "简介" },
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
