import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import Banner, { type BannerSlide } from "@/components/Banner";
import BlogLink from "@/components/BlogLink";
import Empty from "@/components/Empty";
import Sidebar from "@/components/Sidebar";
import { getBlogPage } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [first, second, latest] = await Promise.all([
    getBlogPage({ level: 1, pageSize: 5, useSort: true }),
    getBlogPage({ level: 2, pageSize: 2, useSort: true }),
    getBlogPage({ currentPage: 1, pageSize: 10 }),
  ]);

  const bannerSource = first.records.length
    ? first.records
    : latest.records.slice(0, 5);
  const slides: BannerSlide[] = bannerSource.map((blog) => ({
    oid: blog.oid,
    uid: blog.uid,
    title: blog.title,
    photoUrl: blog.photoUrl,
    type: blog.type,
    outsideLink: blog.outsideLink,
  }));
  const secondData = second.records.length
    ? second.records.slice(0, 2)
    : latest.records.slice(0, 2);

  return (
    <article>
      <div className="picsbox">
        <Banner slides={slides} />
        <div className="toppic">
          {secondData.map((blog) => (
            <li key={blog.uid}>
              <BlogLink blog={blog}>
                <i>
                  <img
                    src={blog.photoUrl || "/static/images/blank.jpg"}
                    alt={blog.title}
                  />
                </i>
                <h2>{blog.title}</h2>
                <span>{blog.blogSort?.sortName || "推荐"}</span>
              </BlogLink>
            </li>
          ))}
        </div>
      </div>
      <div className="blank" />

      <div className="blogsbox">
        {latest.records.map((blog) => (
          <ArticleCard key={blog.uid} blog={blog} />
        ))}
        {latest.records.length === 0 && <Empty />}
        <div className="isEnd" style={{ textAlign: "center", padding: "20px 0" }}>
          {latest.total > latest.records.length ? (
            <Link href="/list" className="mogu-load-more">
              查看更多文章
            </Link>
          ) : (
            <span style={{ color: "#9a9a9a" }}>我也是有底线的~</span>
          )}
        </div>
      </div>

      <Sidebar />
    </article>
  );
}
