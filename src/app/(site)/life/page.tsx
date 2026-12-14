import PageBanner from "@/components/PageBanner";
import TimelineList from "@/components/TimelineList";
import { getBlogPage, getSorts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "生活随笔" };

export default async function LifePage() {
  const sorts = await getSorts();
  const sort =
    sorts.find((s) => /生活|随笔|日常/.test(s.sortName)) ?? null;

  let result;
  if (sort) {
    result = await getBlogPage({ blogSortUid: sort.uid, pageSize: 50 });
  } else {
    result = await getBlogPage({ pageSize: 12 });
  }

  return (
    <div className="container" style={{ marginTop: 80 }}>
      <PageBanner
        title="生活随笔"
        subtitle="记录生活里的小确幸与碎碎念"
      />
      <TimelineList blogs={result.records} />
    </div>
  );
}
