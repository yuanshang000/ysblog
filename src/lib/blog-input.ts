function str(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function num(value: unknown, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function buildBlogData(body: Record<string, unknown>) {
  return {
    title: str(body.title).slice(0, 200),
    summary: str(body.summary).slice(0, 500) || null,
    content: str(body.content),
    coverUrl: str(body.coverUrl) || null,
    tagUid: Array.isArray(body.tagUids)
      ? (body.tagUids as string[]).join(",")
      : str(body.tagUid),
    blogSortUid: str(body.blogSortUid) || null,
    author: str(body.author) || null,
    level: num(body.level, 0),
    isOriginal: str(body.isOriginal, "1"),
    isPublish: str(body.isPublish, "1"),
    status: num(body.status, 1),
    type: num(body.type, 0),
    outsideLink: str(body.outsideLink) || null,
    articlesPart: str(body.articlesPart) || null,
    copyright: str(body.copyright) || null,
    sort: num(body.sort, 0),
  };
}
