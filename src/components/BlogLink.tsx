import Link from "next/link";
import type { ReactNode } from "react";

type BlogLinkTarget = {
  oid: number;
  type: number;
  outsideLink: string | null;
};

export function isExternalBlog(blog: BlogLinkTarget) {
  return blog.type === 1 && Boolean(blog.outsideLink);
}

export function blogLinkHref(blog: BlogLinkTarget) {
  return isExternalBlog(blog)
    ? (blog.outsideLink as string)
    : `/info/${blog.oid}`;
}

export default function BlogLink({
  blog,
  children,
  className,
  title,
}: {
  blog: BlogLinkTarget;
  children: ReactNode;
  className?: string;
  title?: string;
}) {
  const href = blogLinkHref(blog);
  if (isExternalBlog(blog)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        title={title}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} title={title}>
      {children}
    </Link>
  );
}
