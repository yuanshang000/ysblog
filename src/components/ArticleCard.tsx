import Link from "next/link";
import type { BlogDTO } from "@/lib/dto";
import { stripHtml } from "@/lib/content";

function blogHref(blog: BlogDTO) {
  if (blog.type === 1 && blog.outsideLink) return blog.outsideLink;
  return `/info/${blog.oid}`;
}

export default function ArticleCard({ blog }: { blog: BlogDTO }) {
  const href = blogHref(blog);
  const external = blog.type === 1 && !!blog.outsideLink;
  const summary = stripHtml(blog.summary || "", 180);

  return (
    <div className="blogs">
      <h3 className="blogtitle">
        {external ? (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {blog.title}
          </a>
        ) : (
          <Link href={href}>{blog.title}</Link>
        )}
      </h3>

      {blog.photoUrl && (
        <span className="blogpic">
          {external ? (
            <a href={href} target="_blank" rel="noopener noreferrer">
              <img src={blog.photoUrl} alt={blog.title} loading="lazy" />
            </a>
          ) : (
            <Link href={href}>
              <img src={blog.photoUrl} alt={blog.title} loading="lazy" />
            </Link>
          )}
        </span>
      )}

      {summary && <p className="blogtext">{summary}</p>}

      <div className="bloginfo">
        <ul>
          {blog.author && (
            <li className="author">
              <span className="iconfont">&#xe60f;</span>
              <Link href={`/list?author=${encodeURIComponent(blog.author)}`}>
                {blog.author}
              </Link>
            </li>
          )}
          {blog.blogSort && (
            <li className="lmname">
              <span className="iconfont">&#xe603;</span>
              <Link href={`/list?sortUid=${blog.blogSort.uid}`}>
                {blog.blogSort.sortName}
              </Link>
            </li>
          )}
          <li className="view">
            <span className="iconfont">&#xe8c7;</span>
            <span>{blog.clickCount}</span>
          </li>
          <li className="createTime">
            <span className="iconfont">&#xe606;</span>
            {blog.createTime}
          </li>
        </ul>
      </div>
    </div>
  );
}
