import PageBanner from "@/components/PageBanner";
import SideList from "@/components/SideList";
import TimelineList from "@/components/TimelineList";
import { getArchiveMonths, getBlogsByMonth } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "归档" };

export default async function SortPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const months = await getArchiveMonths();
  const requested = typeof sp.month === "string" ? sp.month : undefined;
  const selected =
    months.find((m) => m.month === requested) ?? months[0] ?? null;
  const blogs = selected ? await getBlogsByMonth(selected.month) : [];

  const sideItems = months.map((m) => ({
    key: m.month,
    label: m.label,
    href: `/sort/${m.month}`,
    count: m.count,
  }));

  return (
    <div className="container" style={{ marginTop: 80 }}>
      <PageBanner
        title="文章归档"
        subtitle={`按时间回顾每一篇文章，共 ${months.length} 个月份`}
      />
      <div className="mogu-two-col">
        <SideList
          title="按月份归档"
          items={sideItems}
          activeKey={selected?.month}
        />
        <div>
          {selected && (
            <h2
              style={{
                fontSize: 18,
                margin: "4px 0 14px",
                color: "#1f2d3d",
              }}
            >
              {selected.label}（{selected.count} 篇）
            </h2>
          )}
          <TimelineList blogs={blogs} />
        </div>
      </div>
    </div>
  );
}
