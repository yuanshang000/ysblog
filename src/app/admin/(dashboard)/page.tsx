import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/dto";

export const dynamic = "force-dynamic";

export const metadata = { title: "仪表盘" };

export default async function AdminDashboardPage() {
  const [
    blogCount,
    draftCount,
    sortCount,
    tagCount,
    linkCount,
    visitCount,
    recentBlogs,
  ] = await Promise.all([
    prisma.blog.count(),
    prisma.blog.count({ where: { isPublish: "0" } }),
    prisma.blogSort.count(),
    prisma.tag.count(),
    prisma.link.count(),
    prisma.webVisit.count(),
    prisma.blog.findMany({
      orderBy: { createTime: "desc" },
      take: 6,
      select: {
        oid: true,
        uid: true,
        title: true,
        createTime: true,
        isPublish: true,
        clickCount: true,
      },
    }),
  ]);

  const stats = [
    { label: "文章总数", value: blogCount },
    { label: "草稿", value: draftCount },
    { label: "分类", value: sortCount },
    { label: "标签", value: tagCount },
    { label: "友链", value: linkCount },
    { label: "访问记录", value: visitCount },
  ];

  return (
    <>
      <div className="admin-topbar">
        <h1>仪表盘</h1>
        <Link href="/admin/blogs/new" className="mogu-btn">
          + 写文章
        </Link>
      </div>

      <div className="admin-stats">
        {stats.map((item) => (
          <div className="admin-stat" key={item.label}>
            <div className="label">{item.label}</div>
            <div className="value">{item.value}</div>
          </div>
        ))}
      </div>

      <div className="admin-card">
        <h2>最近文章</h2>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>标题</th>
                <th>状态</th>
                <th>阅读</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {recentBlogs.map((blog) => (
                <tr key={blog.uid}>
                  <td>
                    <Link href={`/info/${blog.oid}`} target="_blank">
                      {blog.title}
                    </Link>
                  </td>
                  <td>
                    {blog.isPublish === "1" ? (
                      <span className="mogu-pill green">已发布</span>
                    ) : (
                      <span className="mogu-pill">草稿</span>
                    )}
                  </td>
                  <td>{blog.clickCount}</td>
                  <td>{formatDateTime(blog.createTime)}</td>
                  <td className="actions">
                    <Link
                      href={`/admin/blogs/${blog.uid}/edit`}
                      className="mogu-btn secondary"
                      style={{ padding: "5px 12px", fontSize: 13 }}
                    >
                      编辑
                    </Link>
                  </td>
                </tr>
              ))}
              {recentBlogs.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ color: "#909399" }}>
                    还没有文章
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
