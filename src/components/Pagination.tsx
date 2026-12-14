import Link from "next/link";

type Query = Record<string, string | number | undefined | null>;

function buildHref(basePath: string, query: Query, page: number) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });
  if (page > 1) params.set("currentPage", String(page));
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export default function Pagination({
  current,
  pages,
  basePath,
  query = {},
}: {
  current: number;
  pages: number;
  basePath: string;
  query?: Query;
}) {
  if (pages <= 1) return null;

  const numbers: number[] = [];
  const start = Math.max(1, current - 2);
  const end = Math.min(pages, current + 2);
  for (let i = start; i <= end; i += 1) numbers.push(i);

  return (
    <div className="pagelist">
      {current > 1 ? (
        <Link href={buildHref(basePath, query, current - 1)}>上一页</Link>
      ) : (
        <span className="disabled">上一页</span>
      )}

      {start > 1 && (
        <>
          <Link href={buildHref(basePath, query, 1)}>1</Link>
          {start > 2 && <span className="disabled">…</span>}
        </>
      )}

      {numbers.map((n) =>
        n === current ? (
          <b key={n}>{n}</b>
        ) : (
          <Link key={n} href={buildHref(basePath, query, n)}>
            {n}
          </Link>
        )
      )}

      {end < pages && (
        <>
          {end < pages - 1 && <span className="disabled">…</span>}
          <Link href={buildHref(basePath, query, pages)}>{pages}</Link>
        </>
      )}

      {current < pages ? (
        <Link href={buildHref(basePath, query, current + 1)}>下一页</Link>
      ) : (
        <span className="disabled">下一页</span>
      )}
    </div>
  );
}
