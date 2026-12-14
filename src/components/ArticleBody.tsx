"use client";

import { useEffect, useRef } from "react";
import hljs from "highlight.js";

export default function ArticleBody({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>("pre code").forEach((block) => {
      try {
        delete block.dataset.highlighted;
        hljs.highlightElement(block);
      } catch {
        // 忽略无法高亮的语言
      }
    });
  }, [html]);

  return (
    <div
      ref={ref}
      className="news_con ck-content fixck"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
