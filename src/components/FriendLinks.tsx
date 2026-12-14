"use client";

import type { Link as LinkModel } from "@prisma/client";

export default function FriendLinks({
  link,
}: {
  link: Pick<LinkModel, "uid" | "title" | "url">;
}) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        fetch(`/api/index/addLinkCount?uid=${encodeURIComponent(link.uid)}`, {
          method: "GET",
          keepalive: true,
        }).catch(() => undefined);
      }}
    >
      {link.title}
    </a>
  );
}
