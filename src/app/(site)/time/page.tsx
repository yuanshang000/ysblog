import BlogLink from "@/components/BlogLink";
import PageBanner from "@/components/PageBanner";
import { getTimeline } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = { title: "时间轴" };

export default async function TimePage() {
  const years = await getTimeline();

  return (
    <div className="container" style={{ marginTop: 80 }}>
      <PageBanner
        title="时间轴"
        subtitle="时光飞逝，记录每一次思考与成长"
      />
      {years.map((group) => (
        <div key={group.year} style={{ marginBottom: 26 }}>
          <h2
            style={{
              fontSize: 22,
              color: "#1f2d3d",
              margin: "10px 0 14px",
            }}
          >
            {group.year} 年
          </h2>
          <div className="timebox" style={{ height: "auto", maxHeight: 900 }}>
            <ul id="list">
              {group.months.flatMap((month) =>
                month.blogs.map((blog) => (
                  <li key={blog.uid}>
                    <span>{blog.createTime.slice(0, 10)}</span>
                    <BlogLink blog={blog} title={blog.title}>
                      {blog.title}
                    </BlogLink>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      ))}
      {years.length === 0 && (
        <div className="mogu-empty">还没有文章，时间轴空空如也~</div>
      )}
    </div>
  );
}
