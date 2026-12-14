import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import Empty from "@/components/Empty";
import Pagination from "@/components/Pagination";
import Sidebar from "@/components/Sidebar";
import { getBlogPage, getSorts, getTags } from "@/lib/queries";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(sp: Record<string, string | string[] | undefined>, key: string) {
  const value = sp[key];
  return typeof value === "string" ? value : undefined;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const keyword = pick(sp, "keyword");
  return { title: keyword ? `搜索：${keyword}` : "全部文章" };
}

export default async function ListPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const keyword = pick(sp, "keyword");
  const sortUid = pick(sp, "sortUid");
  const tagUid = pick(sp, "tagUid");
  const author = pick(sp, "author");
  const currentPage = Number(pick(sp, "currentPage") || 1);

  const [result, sorts, tags] = await Promise.all([
    getBlogPage({
      currentPage: Number.isFinite(currentPage) ? currentPage : 1,
      pageSize: 10,
      keyword,
      blogSortUid: sortUid,
      tagUid,
      author,
    }),
    getSorts(),
    getTags(),
  ]);

  const sort = sortUid ? sorts.find((s) => s.uid === sortUid) : undefined;
  const tag = tagUid ? tags.find((t) => t.uid === tagUid) : undefined;

  let title = "全部文章";
  let subtitle = `共 ${result.total} 篇文章`;
  if (keyword) {
    title = `搜索：${keyword}`;
    subtitle = `找到 ${result.total} 篇相关文章`;
  } else if (sort) {
    title = `分类：${sort.sortName}`;
  } else if (tag) {
    title = `标签：${tag.content}`;
  } else if (author) {
    title = `作者：${author}`;
  }

  return (
    <article>
      <h1 className="t_nav">
        <span>{subtitle}</span>
        <Link href="/" className="n1">
          网站首页
        </Link>
        <a href="javascript:void(0);" className="n2">
          文章列表
        </a>
      </h1>

      <div className="blogsbox">
        {result.records.map((blog) => (
          <ArticleCard key={blog.uid} blog={blog} />
        ))}
        {result.records.length === 0 && (
          <Empty text={keyword ? "没有搜索到相关文章~" : "暂时还没有文章"} />
        )}
        <Pagination
          current={result.current}
          pages={result.pages}
          basePath="/list"
          query={{ keyword, sortUid, tagUid, author }}
        />
      </div>

      <Sidebar />
    </article>
  );
}
