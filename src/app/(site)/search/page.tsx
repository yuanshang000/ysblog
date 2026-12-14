import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const keyword =
    typeof sp.keyword === "string"
      ? sp.keyword
      : typeof sp.keywords === "string"
      ? sp.keywords
      : "";
  redirect(keyword ? `/list?keyword=${encodeURIComponent(keyword)}` : "/list");
}
