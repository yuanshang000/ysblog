"use client";

import ResourceManager from "@/components/admin/ResourceManager";

export default function AdminNavbarsPage() {
  return (
    <ResourceManager
      title="导航管理"
      endpoint="/api/admin/navbars"
      fields={[
        { key: "name", label: "导航名称", required: true },
        { key: "url", label: "链接", required: true, placeholder: "/about 或 https://" },
        { key: "parentUid", label: "父级 UID（可空）" },
        { key: "icon", label: "图标（可空）" },
        { key: "sort", label: "排序（越小越靠前）", type: "number", defaultValue: "0" },
        {
          key: "isShow",
          label: "是否显示",
          type: "select",
          defaultValue: "1",
          options: [
            { label: "显示", value: 1 },
            { label: "隐藏", value: 0 },
          ],
        },
        {
          key: "isJumpExternalUrl",
          label: "是否外链",
          type: "select",
          defaultValue: "0",
          options: [
            { label: "站内链接", value: 0 },
            { label: "外部链接", value: 1 },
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
        { key: "name", label: "名称" },
        { key: "url", label: "链接" },
        { key: "parentUid", label: "父级" },
        { key: "sort", label: "排序" },
        {
          key: "isShow",
          label: "显示",
          render: (row) =>
            Number(row.isShow) === 1 ? (
              <span className="mogu-pill green">显示</span>
            ) : (
              <span className="mogu-pill">隐藏</span>
            ),
        },
      ]}
    />
  );
}
