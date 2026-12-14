import Link from "next/link";
import { notFound } from "next/navigation";
import PageBanner from "@/components/PageBanner";
import TimelineList from "@/components/TimelineList";
import { getSubjectItems, getSubjects } from "@/lib/queries";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ uid: string }> };

export async function generateMetadata({ params }: Props) {
  const { uid } = await params;
  const subjects = await getSubjects();
  const subject = subjects.find((s) => s.uid === uid);
  return { title: subject ? subject.title : "专题" };
}

export default async function SubjectDetailPage({ params }: Props) {
  const { uid } = await params;
  const [subjects, items] = await Promise.all([
    getSubjects(),
    getSubjectItems(uid),
  ]);
  const subject = subjects.find((s) => s.uid === uid);
  if (!subject) notFound();

  return (
    <div className="container" style={{ marginTop: 80 }}>
      <PageBanner
        title={subject.title}
        subtitle={subject.summary || "专题文章列表"}
      />
      <div style={{ marginBottom: 20 }}>
        <Link href="/subject" style={{ color: "#00a7eb" }}>
          ← 返回专题总览
        </Link>
      </div>
      <TimelineList blogs={items} />
    </div>
  );
}
