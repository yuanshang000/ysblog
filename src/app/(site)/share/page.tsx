import PageBanner from "@/components/PageBanner";
import TimelineList from "@/components/TimelineList";
import { getBlogPage, getSorts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "学习教程" };

export default async function SharePage() {
  const sorts = await getSorts();
  const sort =
    sorts.find((s) => s.sortName.includes("教程")) ??
    sorts.find((s) => s.sortName.includes("学习")) ??
    sorts.find((s) => /资源|分享/.test(s.sortName)) ??
    null;

  let blogs;
  if (sort) {
    blogs = await getBlogPage({ blogSortUid: sort.uid, pageSize: 50 });
  } else {
    const result = await getBlogPage({ level: 3, pageSize: 12, useSort: true });
    blogs =
      result.records.length > 0
        ? result
        : await getBlogPage({ pageSize: 12 });
  }

  return (
    <div className="container" style={{ marginTop: 80 }}>
      <PageBanner
        title="学习教程"
        subtitle={sort ? `${sort.sortName} · 系统化学习资料` : "精选学习资料与教程"}
      />
      <TimelineList blogs={blogs.records} />
    </div>
  );
}
