import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

marked.setOptions({ gfm: true, breaks: false });

const HTML_LIKE =
  /^\s*<(p|div|h[1-6]|ul|ol|table|blockquote|pre|section|article|figure|img)\b/i;

/**
 * 原始博客内容可能是 CKEditor 富文本 HTML，也可能是 Markdown。
 * 自动识别并统一 sanitize 后再输出，避免 XSS。
 */
export function renderContent(raw: string | null | undefined): string {
  if (!raw) return "";
  const source = HTML_LIKE.test(raw) ? raw : (marked.parse(raw) as string);
  return sanitizeHtml(source, {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      "img",
      "figure",
      "figcaption",
      "video",
      "source",
      "iframe",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "del",
      "input",
      "details",
      "summary",
    ],
    allowedAttributes: {
      "*": ["class", "id", "style", "align", "data-*"],
      a: ["href", "name", "target", "rel", "title"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      video: ["src", "controls", "width", "height", "poster"],
      source: ["src", "type"],
      iframe: ["src", "width", "height", "frameborder", "allowfullscreen"],
      input: ["type", "checked", "disabled"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https", "data"] },
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          ...(attribs.target === "_blank"
            ? { rel: "noopener noreferrer" }
            : {}),
        },
      }),
    },
  });
}

export function stripHtml(html: string | null | undefined, max = 160): string {
  if (!html) return "";
  const text = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

export type TocItem = { id: string; text: string; level: 2 | 3 };

/** 为 h2/h3 注入锚点 id，并生成目录 */
export function renderContentWithToc(raw: string | null | undefined): {
  html: string;
  toc: TocItem[];
} {
  let html = renderContent(raw);
  // 页面标题已单独渲染，正文开头的 H1 通常与标题重复，去掉
  html = html.replace(/^\s*<h1\b[^>]*>[\s\S]*?<\/h1>\s*/i, "");
  const toc: TocItem[] = [];
  html = html.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (match, level: string, attrs: string, inner: string) => {
      const text = sanitizeHtml(inner, {
        allowedTags: [],
        allowedAttributes: {},
      })
        .replace(/\s+/g, " ")
        .trim();
      if (!text) return match;
      const id = `heading-${toc.length + 1}`;
      toc.push({ id, text, level: Number(level) as 2 | 3 });
      const cleaned = attrs.replace(/\sid\s*=\s*"[^"]*"/gi, "");
      return `<h${level}${cleaned} id="${id}">${inner}</h${level}>`;
    }
  );
  return { html, toc };
}
