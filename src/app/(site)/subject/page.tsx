import Link from "next/link";
import PageBanner from "@/components/PageBanner";
import { getSubjects } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "专题" };

export default async function SubjectPage() {
  const subjects = await getSubjects();
  return (
    <div className="container" style={{ marginTop: 80 }}>
      <PageBanner
        title="技术专题"
        subtitle="把零散的文章串成体系，按专题系统学习"
      />
      <div className="mogu-sort-grid">
        {subjects.map((subject) => (
          <Link
            key={subject.uid}
            href={`/subject/${subject.uid}`}
            className="mogu-sort-card"
          >
            {subject.coverUrl && (
              <img
                src={subject.coverUrl}
                alt={subject.title}
                style={{
                  width: "100%",
                  height: 150,
                  objectFit: "cover",
                  borderRadius: 4,
                  marginBottom: 12,
                }}
              />
            )}
            <h3>{subject.title}</h3>
            <p>{subject.summary || "暂无专题简介"}</p>
            <span className="mogu-count">
              {subject.clickCount} 次浏览 →
            </span>
          </Link>
        ))}
      </div>
      {subjects.length === 0 && (
        <div className="mogu-empty">还没有专题，请先到后台创建</div>
      )}
    </div>
  );
}
