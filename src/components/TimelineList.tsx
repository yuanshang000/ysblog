import Link from "next/link";
import type { BlogDTO } from "@/lib/dto";
import BlogLink from "./BlogLink";

export default function TimelineList({ blogs }: { blogs: BlogDTO[] }) {
  if (!blogs.length) {
    return <div className="mogu-empty">暂时还没有文章</div>;
  }
  return (
    <div className="mogu-timeline">
      {blogs.map((blog) => (
        <div className="mogu-timeline-item" key={blog.uid}>
          <h4>
            <BlogLink blog={blog}>{blog.title}</BlogLink>
          </h4>
          <div className="mogu-timeline-meta">
            <span>{blog.createTime}</span>
            {blog.isOriginal === "1" ? (
              <span className="mogu-pill red">原创</span>
            ) : (
              <span className="mogu-pill">转载</span>
            )}
            {blog.author && (
              <Link href={`/list?author=${encodeURIComponent(blog.author)}`}>
                {blog.author}
              </Link>
            )}
            {blog.blogSort && (
              <Link
                href={`/list?sortUid=${blog.blogSort.uid}`}
                className="mogu-pill green"
              >
                {blog.blogSort.sortName}
              </Link>
            )}
            {blog.tagList.map((tag) => (
              <Link
                key={tag.uid}
                href={`/list?tagUid=${tag.uid}`}
                className="mogu-pill orange"
              >
                {tag.content}
              </Link>
            ))}
            <span>{blog.clickCount} 次阅读</span>
          </div>
        </div>
      ))}
    </div>
  );
}
