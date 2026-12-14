import Link from "next/link";
import PageBanner from "@/components/PageBanner";
import { getSortCounts, getSorts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "分类" };

export default async function ClassifyPage() {
  const [sorts, counts] = await Promise.all([getSorts(), getSortCounts()]);

  return (
    <div className="container" style={{ marginTop: 80 }}>
      <PageBanner
        title="文章分类"
        subtitle="按主题整理的技术文章，选择你感兴趣的方向"
      />
      <div className="mogu-sort-grid">
        {sorts.map((sort) => (
          <Link key={sort.uid} href={`/classify/${sort.uid}`} className="mogu-sort-card">
            <h3>{sort.sortName}</h3>
            <p>{sort.content || "暂无分类简介"}</p>
            <span className="mogu-count">
              {counts[sort.uid] ?? 0} 篇文章 →
            </span>
          </Link>
        ))}
      </div>
      {sorts.length === 0 && (
        <div className="mogu-empty">还没有分类，请先到后台创建</div>
      )}
    </div>
  );
}
