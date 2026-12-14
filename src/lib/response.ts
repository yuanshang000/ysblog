import { NextResponse } from "next/server";

/**
 * 与原版 mogu_blog_v2 接口保持一致的响应格式：
 *   { code: "success", data: ... }
 *   { code: "error", message: "..." }
 * HTTP 状态码统一 200，前端只需判断 code。
 */
export function apiSuccess<T>(data: T) {
  return NextResponse.json({ code: "success", data });
}

export function apiError(message: string, status = 200) {
  return NextResponse.json({ code: "error", message }, { status });
}

export function apiUnauthorized(message = "请先登录") {
  return NextResponse.json({ code: "error", message }, { status: 401 });
}
