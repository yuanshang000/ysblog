import type { TocItem } from "@/lib/content";

export default function Toc({ items }: { items: TocItem[] }) {
  if (!items.length) return null;
  return (
    <div className="mogu-toc">
      <h2>文章目录</h2>
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className={`level-${item.level}`}
        >
          {item.text}
        </a>
      ))}
    </div>
  );
}
