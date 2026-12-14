import Link from "next/link";
import { notFound } from "next/navigation";
import PageBanner from "@/components/PageBanner";
import Pagination from "@/components/Pagination";
import SideList from "@/components/SideList";
import TimelineList from "@/components/TimelineList";
import {
  getBlogPage,
  getTagCounts,
  getTags,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ uid: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props) {
  const { uid } = await params;
  const tags = await getTags();
  const tag = tags.find((t) => t.uid === uid);
  return { title: tag ? `标签：${tag.content}` : "标签" };
}

export default async function TagDetailPage({ params, searchParams }: Props) {
  const { uid } = await params;
  const sp = await searchParams;
  const currentPage = Number(
    typeof sp.currentPage === "string" ? sp.currentPage : 1
  );

  const [tags, counts, result] = await Promise.all([
    getTags(),
    getTagCounts(),
    getBlogPage({
      tagUid: uid,
      currentPage: Number.isFinite(currentPage) ? currentPage : 1,
      pageSize: 10,
    }),
  ]);
  const tag = tags.find((t) => t.uid === uid);
  if (!tag) notFound();

  const sideItems = tags.map((t) => ({
    key: t.uid,
    label: t.content,
    href: `/tag/${t.uid}`,
    count: counts[t.uid] ?? 0,
  }));

  return (
    <div className="container" style={{ marginTop: 80 }}>
      <PageBanner
        title={`标签：${tag.content}`}
        subtitle={`共 ${result.total} 篇相关文章`}
      />
      <div className="mogu-two-col">
        <SideList title="全部标签" items={sideItems} activeKey={uid} />
        <div>
          <TimelineList blogs={result.records} />
          <Pagination
            current={result.current}
            pages={result.pages}
            basePath={`/tag/${uid}`}
          />
        </div>
      </div>
      <div style={{ marginTop: 20 }}>
        <Link href="/tag" style={{ color: "#00a7eb" }}>
          ← 返回标签总览
        </Link>
      </div>
    </div>
  );
}
