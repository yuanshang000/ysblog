import Link from "next/link";
import { notFound } from "next/navigation";
import PageBanner from "@/components/PageBanner";
import Pagination from "@/components/Pagination";
import SideList from "@/components/SideList";
import TimelineList from "@/components/TimelineList";
import {
  getBlogPage,
  getSortCounts,
  getSorts,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ uid: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props) {
  const { uid } = await params;
  const sorts = await getSorts();
  const sort = sorts.find((s) => s.uid === uid);
  return { title: sort ? `分类：${sort.sortName}` : "分类" };
}

export default async function ClassifyDetailPage({ params, searchParams }: Props) {
  const { uid } = await params;
  const sp = await searchParams;
  const currentPage = Number(
    typeof sp.currentPage === "string" ? sp.currentPage : 1
  );

  const [sorts, counts, result] = await Promise.all([
    getSorts(),
    getSortCounts(),
    getBlogPage({
      blogSortUid: uid,
      currentPage: Number.isFinite(currentPage) ? currentPage : 1,
      pageSize: 10,
    }),
  ]);
  const sort = sorts.find((s) => s.uid === uid);
  if (!sort) notFound();

  const sideItems = sorts.map((s) => ({
    key: s.uid,
    label: s.sortName,
    href: `/classify/${s.uid}`,
    count: counts[s.uid] ?? 0,
  }));

  return (
    <div className="container" style={{ marginTop: 80 }}>
      <PageBanner
        title={`分类：${sort.sortName}`}
        subtitle={sort.content || "该分类下的全部文章"}
      />
      <div className="mogu-two-col">
        <SideList title="全部分类" items={sideItems} activeKey={uid} />
        <div>
          <TimelineList blogs={result.records} />
          <Pagination
            current={result.current}
            pages={result.pages}
            basePath={`/classify/${uid}`}
          />
        </div>
      </div>
      <div style={{ marginTop: 20 }}>
        <Link href="/classify" style={{ color: "#00a7eb" }}>
          ← 返回分类总览
        </Link>
      </div>
    </div>
  );
}
