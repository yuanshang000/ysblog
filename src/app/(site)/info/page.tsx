import { notFound, redirect } from "next/navigation";
import { getBlogByUid } from "@/lib/queries";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(sp: Record<string, string | string[] | undefined>, key: string) {
  const value = sp[key];
  return typeof value === "string" ? value : undefined;
}

/** 兼容旧版链接：/info?blogOid=1 或 /info?blogUid=xxx */
export default async function InfoRedirect({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const oid = pick(sp, "blogOid") || pick(sp, "oid");
  if (oid && Number.isFinite(Number(oid))) {
    redirect(`/info/${oid}`);
  }
  const blogUid = pick(sp, "blogUid") || pick(sp, "uid");
  if (blogUid) {
    const blog = await getBlogByUid(blogUid);
    if (blog) redirect(`/info/${blog.oid}`);
  }
  notFound();
}
