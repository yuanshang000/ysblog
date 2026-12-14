import { randomUUID } from "crypto";

/** 生成与原表 uid 一致的 32 位十六进制 ID */
export function newUid(): string {
  return randomUUID().replace(/-/g, "");
}

export function splitUids(value: string | null | undefined): string[] {
  return (value || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
