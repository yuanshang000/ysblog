import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import {
  MATH_ALLOWED_ATTRIBUTES,
  MATH_ALLOWED_TAGS,
  MATH_PARSER_OPTIONS,
  decodeEntities,
  katexToText,
  mathExtension,
  renderMathInHtml,
} from "./math";

marked.setOptions({ gfm: true, breaks: false });
marked.use(mathExtension);

const HTML_LIKE =
  /^\s*<(p|div|h[1-6]|ul|ol|table|blockquote|pre|section|article|figure|img)\b/i;

// 从网页/富文本复制来的正文常被整体转义：标题成 `\##`、加粗成 `\*\*`、
// 每行末尾带 `\` 硬换行、缩进成 `&#x20;`。marked 会把它们当普通段落，
// 标题、列表和公式块全部失效，所以检测到这种形态时先还原成正常 Markdown。
const OVER_ESCAPED_MARKDOWN = /^(?:\\#{1,6}[ \t]|\\\*\*|\\-[ \t])/m;

function normalizeMarkdownSource(raw: string): string {
  if (!OVER_ESCAPED_MARKDOWN.test(raw)) return raw;
  return raw
    .replace(/\\+[ \t]*(?=\r?\n|$)/g, "")
    .replace(/&#x20;|&#32;/gi, " ")
    .replace(/^([ \t]*)\\(#{1,6})[ \t]/gm, "$1$2 ")
    .replace(/^([ \t]*)\\([-*+])[ \t]/gm, "$1$2 ")
    .replace(/^([ \t]*)\\(\d+\.)[ \t]/gm, "$1$2 ")
    .replace(/\\\*/g, "*")
    .replace(/\\_/g, "_");
}

/**
 * 原始博客内容可能是 CKEditor 富文本 HTML，也可能是 Markdown。
 * 自动识别并统一 sanitize 后再输出，避免 XSS。
 */
export function renderContent(raw: string | null | undefined): string {
  if (!raw) return "";
  const source = HTML_LIKE.test(raw)
    ? renderMathInHtml(raw)
    : (marked.parse(normalizeMarkdownSource(raw)) as string);
  const hasMath = source.includes('class="katex"');
  return sanitizeHtml(source, {
    ...(hasMath ? { parser: MATH_PARSER_OPTIONS } : {}),
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      ...MATH_ALLOWED_TAGS,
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
      ...MATH_ALLOWED_ATTRIBUTES,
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
  // 公式同时包含视觉 HTML 与 MathML 两份内容，摘要里只保留 TeX 以免重复
  const source = katexToText(html);
  const text = decodeEntities(
    sanitizeHtml(source, { allowedTags: [], allowedAttributes: {} })
  )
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
      const text = sanitizeHtml(katexToText(inner), {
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
