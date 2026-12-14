import type { Blog, BlogSort, Tag } from "@prisma/client";
import { formatDateTime } from "./date";

export { formatDateTime, formatDate } from "./date";

export type BlogSortDTO = Omit<BlogSort, "createTime" | "updateTime"> & {
  createTime: string;
  updateTime: string;
};

export type TagDTO = Omit<Tag, "createTime" | "updateTime"> & {
  createTime: string;
  updateTime: string;
};

export type BlogDTO = Omit<Blog, "createTime" | "updateTime"> & {
  createTime: string;
  updateTime: string;
  photoUrl: string;
  photoList: string[];
  blogSort: BlogSortDTO | null;
  blogSortName: string;
  tagList: TagDTO[];
  copyright: string;
};

export type PageResult<T> = {
  records: T[];
  total: number;
  size: number;
  current: number;
  pages: number;
};

export function pageResult<T>(
  records: T[],
  total: number,
  current: number,
  size: number
): PageResult<T> {
  return {
    records,
    total,
    current,
    size,
    pages: size > 0 ? Math.ceil(total / size) : 0,
  };
}

export function serializeSort(sort: BlogSort | null | undefined) {
  if (!sort) return null;
  return {
    ...sort,
    createTime: formatDateTime(sort.createTime),
    updateTime: formatDateTime(sort.updateTime),
  };
}

export function serializeTag(tag: Tag) {
  return {
    ...tag,
    createTime: formatDateTime(tag.createTime),
    updateTime: formatDateTime(tag.updateTime),
  };
}

export function toBlogDTO(
  blog: Blog,
  sortMap: Map<string, BlogSort>,
  tagMap: Map<string, Tag>
): BlogDTO {
  const sort = blog.blogSortUid ? sortMap.get(blog.blogSortUid) ?? null : null;
  const tagList = (blog.tagUid || "")
    .split(",")
    .map((uid) => uid.trim())
    .filter(Boolean)
    .map((uid) => tagMap.get(uid))
    .filter((t): t is Tag => Boolean(t));

  const photoUrl = blog.coverUrl || "";
  return {
    ...blog,
    createTime: formatDateTime(blog.createTime),
    updateTime: formatDateTime(blog.updateTime),
    photoUrl,
    photoList: photoUrl ? [photoUrl] : [],
    blogSort: serializeSort(sort),
    blogSortName: sort?.sortName ?? "",
    tagList: tagList.map(serializeTag),
    copyright:
      blog.copyright ||
      `本文为${blog.author || "博主"}原创文章，转载请注明：转载自源殇博客`,
  };
}
