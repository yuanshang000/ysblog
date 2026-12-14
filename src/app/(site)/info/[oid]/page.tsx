import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleBody from "@/components/ArticleBody";
import BlogLink from "@/components/BlogLink";
import Toc from "@/components/Toc";
import ViewTracker from "@/components/ViewTracker";
import { renderContentWithToc, stripHtml } from "@/lib/content";
import { getBlogByOid, getRelatedBlogs } from "@/lib/queries";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ oid: string }> };

export async function generateMetadata({ params }: Props) {
  const { oid } = await params;
  const blog = await getBlogByOid(Number(oid));
  if (!blog) return { title: "文章不存在" };
  return {
    title: blog.title,
    description: stripHtml(blog.summary || blog.content, 150),
    openGraph: {
      title: blog.title,
      description: stripHtml(blog.summary || blog.content, 150),
      images: blog.photoUrl ? [blog.photoUrl] : undefined,
      type: "article",
      publishedTime: blog.createTime,
    },
  };
}

export default async function InfoPage({ params }: Props) {
  const { oid } = await params;
  const blog = await getBlogByOid(Number(oid));
  if (!blog) notFound();

  const related = await getRelatedBlogs(blog);

  const { html, toc } = renderContentWithToc(blog.content);

  return (
    <article>
      <h1 className="t_nav">
        <span>阅读是一种习惯，分享是一种美德</span>
        <Link href="/" className="n1">
          网站首页
        </Link>
        {blog.blogSort && (
          <Link href={`/list?sortUid=${blog.blogSort.uid}`} className="n2">
            {blog.blogSort.sortName}
          </Link>
        )}
      </h1>

      <div className="infosbox">
        <div className="newsview">
          <h3 className="news_title">{blog.title}</h3>

          <div className="bloginfo">
            <ul>
              <li className="author">
                <span className="iconfont">&#xe60f;</span>
                <Link href={`/list?author=${encodeURIComponent(blog.author || "")}`}>
                  {blog.author || "匿名"}
                </Link>
              </li>
              {blog.blogSort && (
                <li className="lmname">
                  <span className="iconfont">&#xe603;</span>
                  <Link href={`/list?sortUid=${blog.blogSort.uid}`}>
                    {blog.blogSort.sortName}
                  </Link>
                </li>
              )}
              <li className="createTime">
                <span className="iconfont">&#xe606;</span>
                {blog.createTime}
              </li>
              <li className="view">
                <span className="iconfont">&#xe8c7;</span>
                {blog.clickCount}
              </li>
            </ul>
          </div>

          {blog.tagList.length > 0 && (
            <div className="tags">
              {blog.tagList.map((tag) => (
                <Link key={tag.uid} href={`/list?tagUid=${tag.uid}`}>
                  {tag.content}
                </Link>
              ))}
            </div>
          )}

          <div className="news_about">
            <strong>版权</strong>
            <span>{blog.copyright}</span>
          </div>

          <ArticleBody html={html} />
        </div>

        {related.length > 0 && (
          <div style={{ padding: "0 30px 30px" }}>
            <div className="otherlink">
              <h2>相关文章</h2>
              <ul>
                {related.map((item) => (
                  <li key={item.uid}>
                    <BlogLink blog={item} title={item.title}>
                      {item.title.length > 18
                        ? `${item.title.slice(0, 18)}…`
                        : item.title}
                    </BlogLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {toc.length > 0 && (
        <div className="sidebar2">
          <Toc items={toc} />
        </div>
      )}

      <ViewTracker uid={blog.uid} />
    </article>
  );
}
