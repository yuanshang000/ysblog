import Link from "next/link";

export type SideItem = {
  key: string;
  label: string;
  href: string;
  count?: number;
};

export default function SideList({
  title,
  items,
  activeKey,
}: {
  title: string;
  items: SideItem[];
  activeKey?: string;
}) {
  return (
    <div className="mogu-side-list">
      <h3>{title}</h3>
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className={item.key === activeKey ? "active" : ""}
        >
          {item.label}
          {typeof item.count === "number" ? ` (${item.count})` : ""}
        </Link>
      ))}
    </div>
  );
}
