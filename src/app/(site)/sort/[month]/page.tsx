import { notFound } from "next/navigation";
import PageBanner from "@/components/PageBanner";
import SideList from "@/components/SideList";
import TimelineList from "@/components/TimelineList";
import { getArchiveMonths, getBlogsByMonth } from "@/lib/queries";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ month: string }> };

export async function generateMetadata({ params }: Props) {
  const { month } = await params;
  return { title: `归档：${month}` };
}

export default async function SortMonthPage({ params }: Props) {
  const { month } = await params;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) notFound();

  const [months, blogs] = await Promise.all([
    getArchiveMonths(),
    getBlogsByMonth(month),
  ]);
  const selected = months.find((m) => m.month === month);
  const label = selected?.label || month;

  const sideItems = months.map((m) => ({
    key: m.month,
    label: m.label,
    href: `/sort/${m.month}`,
    count: m.count,
  }));

  return (
    <div className="container" style={{ marginTop: 80 }}>
      <PageBanner title={`归档：${label}`} subtitle={`共 ${blogs.length} 篇文章`} />
      <div className="mogu-two-col">
        <SideList title="按月份归档" items={sideItems} activeKey={month} />
        <TimelineList blogs={blogs} />
      </div>
    </div>
  );
}
