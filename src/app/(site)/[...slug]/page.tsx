import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

// 捕获未匹配的路径，统一使用站点布局内的 404 页面
export default function NotFoundCatchAll() {
  notFound();
}
