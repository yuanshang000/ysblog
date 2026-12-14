"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";

export type ResourceField = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number" | "select";
  options?: { label: string; value: string | number }[];
  required?: boolean;
  placeholder?: string;
  full?: boolean;
  defaultValue?: string;
};

export type ResourceColumn = {
  key: string;
  label: string;
  render?: (row: Record<string, unknown>) => ReactNode;
};

type Props = {
  title: string;
  endpoint: string;
  fields: ResourceField[];
  columns: ResourceColumn[];
  rowKey?: string;
  transform?: (form: Record<string, string>) => Record<string, unknown>;
  prepareEdit?: (row: Record<string, unknown>) => Record<string, string>;
  emptyText?: string;
};

function emptyForm(fields: ResourceField[]) {
  return fields.reduce<Record<string, string>>((acc, field) => {
    acc[field.key] = field.defaultValue ?? "";
    return acc;
  }, {});
}

export default function ResourceManager({
  title,
  endpoint,
  fields,
  columns,
  rowKey = "uid",
  transform,
  prepareEdit,
  emptyText = "暂无数据",
}: Props) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [form, setForm] = useState<Record<string, string>>(() =>
    emptyForm(fields)
  );
  const [editingUid, setEditingUid] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(endpoint, { cache: "no-store" });
      const json = await res.json();
      if (json.code === "success") {
        setRows(Array.isArray(json.data) ? json.data : []);
      } else {
        setError(json.message || "加载失败");
      }
    } catch {
      setError("网络异常，加载失败");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    load();
  }, [load]);

  function setField(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function resetForm() {
    setForm(emptyForm(fields));
    setEditingUid("");
    setMessage("");
    setError("");
  }

  function edit(row: Record<string, unknown>) {
    const next = prepareEdit
      ? prepareEdit(row)
      : fields.reduce<Record<string, string>>((acc, field) => {
          const value = row[field.key];
          acc[field.key] =
            value === null || value === undefined ? "" : String(value);
          return acc;
        }, {});
    setForm({ ...emptyForm(fields), ...next });
    setEditingUid(String(row[rowKey] ?? ""));
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    for (const field of fields) {
      if (field.required && !String(form[field.key] ?? "").trim()) {
        setError(`请填写「${field.label}」`);
        return;
      }
    }

    const payload = transform
      ? transform(form)
      : fields.reduce<Record<string, unknown>>((acc, field) => {
          const raw = form[field.key] ?? "";
          acc[field.key] = field.type === "number" ? Number(raw || 0) : raw;
          return acc;
        }, {});

    setSaving(true);
    try {
      const res = await fetch(
        editingUid ? `${endpoint}/${editingUid}` : endpoint,
        {
          method: editingUid ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const json = await res.json();
      if (json.code === "success") {
        setMessage(editingUid ? "修改成功" : "新增成功");
        setForm(emptyForm(fields));
        setEditingUid("");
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

  async function remove(uid: string) {
    if (!window.confirm("确定删除这条记录吗？此操作不可恢复。")) return;
    setError("");
    setMessage("");
    try {
      const res = await fetch(`${endpoint}/${uid}`, { method: "DELETE" });
      const json = await res.json();
      if (json.code === "success") {
        setMessage("删除成功");
        await load();
      } else {
        setError(json.message || "删除失败");
      }
    } catch {
      setError("网络异常，删除失败");
    }
  }

  return (
    <>
      <div className="admin-topbar">
        <h1>{title}</h1>
      </div>

      <div className="admin-card">
        <h2>{editingUid ? "编辑记录" : "新增记录"}</h2>
        {error && <div className="admin-alert">{error}</div>}
        {message && (
          <div
            className="admin-alert"
            style={{ background: "#f0f9eb", color: "#67c23a" }}
          >
            {message}
          </div>
        )}
        <form className="admin-form" onSubmit={submit}>
          <div className="form-row">
            {fields.map((field) => (
              <div
                className={`form-item${field.full ? " full" : ""}`}
                key={field.key}
              >
                <label>
                  {field.label}
                  {field.required ? " *" : ""}
                </label>
                {field.type === "textarea" ? (
                  <textarea
                    value={form[field.key] ?? ""}
                    placeholder={field.placeholder}
                    onChange={(e) => setField(field.key, e.target.value)}
                  />
                ) : field.type === "select" ? (
                  <select
                    value={form[field.key] ?? ""}
                    onChange={(e) => setField(field.key, e.target.value)}
                  >
                    <option value="">请选择</option>
                    {field.options?.map((option) => (
                      <option key={String(option.value)} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type === "number" ? "number" : "text"}
                    value={form[field.key] ?? ""}
                    placeholder={field.placeholder}
                    onChange={(e) => setField(field.key, e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="mogu-btn" disabled={saving}>
              {saving ? "保存中…" : editingUid ? "保存修改" : "新增"}
            </button>
            {editingUid && (
              <button
                type="button"
                className="mogu-btn secondary"
                onClick={resetForm}
              >
                取消编辑
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="admin-card">
        <h2>{title}列表</h2>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key}>{column.label}</th>
                ))}
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={String(row[rowKey])}>
                  {columns.map((column) => (
                    <td key={column.key}>
                      {column.render
                        ? column.render(row)
                        : String(row[column.key] ?? "")}
                    </td>
                  ))}
                  <td className="actions">
                    <button
                      type="button"
                      className="mogu-btn secondary"
                      style={{ padding: "5px 12px", fontSize: 13 }}
                      onClick={() => edit(row)}
                    >
                      编辑
                    </button>
                    <button
                      type="button"
                      className="mogu-btn danger"
                      style={{ padding: "5px 12px", fontSize: 13 }}
                      onClick={() => remove(String(row[rowKey]))}
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && rows.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    style={{ color: "#909399" }}
                  >
                    {emptyText}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {loading && (
          <p style={{ color: "#909399", marginTop: 12, fontSize: 13 }}>
            加载中…
          </p>
        )}
      </div>
    </>
  );
}
