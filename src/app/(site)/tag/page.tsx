import Link from "next/link";
import PageBanner from "@/components/PageBanner";
import { getTagCounts, getTags } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "标签" };

export default async function TagPage() {
  const [tags, counts] = await Promise.all([getTags(), getTagCounts()]);

  return (
    <div className="container" style={{ marginTop: 80 }}>
      <PageBanner
        title="文章标签"
        subtitle="用标签快速找到同一主题下的文章"
      />
      <div className="cloud" style={{ padding: 24 }}>
        <ul>
          {tags.map((tag) => (
            <Link key={tag.uid} href={`/tag/${tag.uid}`}>
              {tag.content} ({counts[tag.uid] ?? 0})
            </Link>
          ))}
        </ul>
      </div>
      {tags.length === 0 && (
        <div className="mogu-empty">还没有标签，请先到后台创建</div>
      )}
    </div>
  );
}
