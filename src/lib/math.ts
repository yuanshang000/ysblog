import katex from "katex";
import type {
  MarkedExtension,
  TokenizerAndRendererExtension,
  Tokens,
} from "marked";

type MathToken = Tokens.Generic & {
  type: "mathBlock" | "mathInline";
  text: string;
  displayMode: boolean;
};

const KATEX_OPTIONS = {
  throwOnError: false,
  strict: "ignore" as const,
  trust: false,
  output: "htmlAndMathml" as const,
};

/**
 * 正文里的公式常从其他编辑器复制而来，会残留 Markdown 转义，
 * 例如 `\_`、`\#`、`\\%`。在交给 KaTeX 之前统一还原。
 */
function normalizeTex(tex: string): string {
  return tex
    .replace(/\\\\%/g, "\\%")
    .replace(/\\_/g, "_")
    .replace(/\\#/g, "#")
    .replace(/\\\*/g, "*")
    .trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderTex(tex: string, displayMode: boolean): string {
  const source = normalizeTex(tex);
  if (!source) return "";
  try {
    return katex.renderToString(source, { ...KATEX_OPTIONS, displayMode });
  } catch {
    return `<code class="math-error">${escapeHtml(source)}</code>`;
  }
}

// 行间公式：$$...$$ 或 \[...\]，允许单行与多行
const BLOCK_RULE =
  /^[ \t]*(?:\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\])[ \t]*(?:\n+|$)/;

// 行内公式：$$...$$ / $...$ / \(...\)
const INLINE_RULE =
  /^\$\$([^\n$]+?)\$\$|^\$(?!\$)([^\n$]+?)\$(?!\$)|^\\\(([\s\S]+?)\\\)/;

// 纯数字（如 $5）通常是货币而不是公式
const CURRENCY_LIKE = /^[\d.,]+$/;
// 去掉 \text{...} 后仍有中文，说明是普通文本里的美元符号
const CJK = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/;

function looksLikeProse(tex: string): boolean {
  const stripped = tex.replace(/\\text\s*\{[^{}]*\}/g, "");
  return CJK.test(stripped);
}

const blockMath: TokenizerAndRendererExtension = {
  name: "mathBlock",
  level: "block",
  start(src) {
    const dd = src.indexOf("$$");
    const bracket = src.indexOf("\\[");
    const indexes = [dd, bracket].filter((i) => i >= 0);
    return indexes.length ? Math.min(...indexes) : undefined;
  },
  tokenizer(src) {
    const match = BLOCK_RULE.exec(src);
    if (!match) return undefined;
    const tex = match[1] ?? match[2] ?? "";
    if (!tex.trim()) return undefined;
    return {
      type: "mathBlock",
      raw: match[0],
      text: tex,
      displayMode: true,
    } satisfies MathToken;
  },
  renderer(token) {
    return renderTex((token as MathToken).text, true) + "\n";
  },
};

const inlineMath: TokenizerAndRendererExtension = {
  name: "mathInline",
  level: "inline",
  start(src) {
    const dollar = src.indexOf("$");
    const paren = src.indexOf("\\(");
    const indexes = [dollar, paren].filter((i) => i >= 0);
    return indexes.length ? Math.min(...indexes) : undefined;
  },
  tokenizer(src) {
    const match = INLINE_RULE.exec(src);
    if (!match) return undefined;
    const tex = match[1] ?? match[2] ?? match[3] ?? "";
    if (!tex.trim()) return undefined;
    if (!match[1] && CURRENCY_LIKE.test(tex.trim())) return undefined;
    if (looksLikeProse(tex)) return undefined;
    return {
      type: "mathInline",
      raw: match[0],
      text: tex,
      displayMode: Boolean(match[1]),
    } satisfies MathToken;
  },
  renderer(token) {
    const math = token as MathToken;
    return renderTex(math.text, math.displayMode);
  },
};

export const mathExtension: MarkedExtension = {
  extensions: [blockMath, inlineMath],
};

/** 供已存为 HTML 的正文使用：跳过标签与代码块，只替换文本节点中的公式 */
export function renderMathInHtml(html: string): string {
  const parts = html.split(/(<[^>]+>)/g);
  let skipDepth = 0;
  return parts
    .map((part) => {
      if (part.startsWith("<")) {
        if (/^<(pre|code)\b/i.test(part)) skipDepth += 1;
        else if (/^<\/(pre|code)\s*>/i.test(part)) {
          skipDepth = Math.max(0, skipDepth - 1);
        }
        return part;
      }
      if (skipDepth > 0 || !part) return part;
      return part.replace(
        /\$\$([^\n$]+?)\$\$|\$(?!\$)([^\n$]+?)\$(?!\$)|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g,
        (raw, display: string, inline: string, bracket: string, paren: string) => {
          const tex = display ?? inline ?? bracket ?? paren ?? "";
          if (!tex.trim()) return raw;
          if (inline && CURRENCY_LIKE.test(tex.trim())) return raw;
          if (inline && looksLikeProse(tex)) return raw;
          return renderTex(tex, Boolean(display ?? bracket));
        }
      );
    })
    .join("");
}

export function decodeEntities(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

/**
 * 把 KaTeX 输出（视觉 HTML + MathML 两份内容）还原成一行 TeX，
 * 供目录、摘要等纯文本场景使用，避免字符重复。
 */
export function katexToText(html: string): string {
  const OPEN = '<span class="katex">';
  let out = "";
  let cursor = 0;
  while (cursor < html.length) {
    const start = html.indexOf(OPEN, cursor);
    if (start < 0) {
      out += html.slice(cursor);
      break;
    }
    out += html.slice(cursor, start);
    let depth = 0;
    let i = start;
    while (i < html.length) {
      const nextOpen = html.indexOf("<span", i);
      const nextClose = html.indexOf("</span>", i);
      if (nextClose < 0) {
        i = html.length;
        break;
      }
      if (nextOpen >= 0 && nextOpen < nextClose) {
        depth += 1;
        i = nextOpen + "<span".length;
      } else {
        depth -= 1;
        i = nextClose + "</span>".length;
        if (depth === 0) break;
      }
    }
    const inner = html.slice(start, i);
    const tex = /<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/.exec(
      inner
    );
    out += tex ? decodeEntities(tex[1]) : "";
    cursor = i;
  }
  return out;
}

/** KaTeX 生成的 MathML / SVG 标签，需要在 sanitize 时放行 */
export const MATH_ALLOWED_TAGS = [
  "math",
  "semantics",
  "annotation",
  "mrow",
  "mi",
  "mo",
  "mn",
  "ms",
  "mtext",
  "mspace",
  "mfrac",
  "msqrt",
  "mroot",
  "mstyle",
  "merror",
  "mpadded",
  "mphantom",
  "menclose",
  "mtable",
  "mtr",
  "mtd",
  "mlabeledtr",
  "msub",
  "msup",
  "msubsup",
  "mover",
  "munder",
  "munderover",
  "mmultiscripts",
  "mprescripts",
  "none",
  "maction",
  "svg",
  "g",
  "path",
  "line",
  "rect",
  "defs",
  "use",
  "marker",
  "clippath",
  "clipPath",
  "foreignobject",
  "foreignObject",
];

export const MATH_ALLOWED_ATTRIBUTES: Record<string, string[]> = {
  math: ["xmlns", "display", "displaystyle", "scriptlevel"],
  annotation: ["encoding"],
  semantics: ["encoding"],
  mstyle: ["displaystyle", "scriptlevel", "mathcolor", "mathbackground"],
  mo: ["fence", "separator", "stretchy", "symmetric", "lspace", "rspace"],
  mspace: ["width", "height", "depth"],
  menclose: ["notation"],
  mtable: ["columnalign", "rowspacing", "columnspacing"],
  mtd: ["columnalign", "columnspan", "rowspan"],
  svg: [
    "xmlns",
    "width",
    "height",
    "viewBox",
    "preserveAspectRatio",
    "style",
  ],
  g: ["transform", "fill", "stroke"],
  path: ["d", "fill", "stroke", "stroke-width", "transform"],
  line: ["x1", "y1", "x2", "y2", "stroke", "stroke-width"],
  rect: ["x", "y", "width", "height", "fill", "stroke"],
  use: ["href", "xlink:href", "x", "y", "transform"],
  marker: ["id", "markerwidth", "markerheight", "refx", "refy", "orient"],
  clippath: ["id"],
};

/** sanitize-html 默认会把 SVG 的 viewBox 等属性转成小写，导致公式错位 */
export const MATH_PARSER_OPTIONS = {
  lowerCaseTags: false,
  lowerCaseAttributeNames: false,
} as const;
