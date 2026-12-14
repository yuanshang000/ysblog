import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "public", "static", "covers");
mkdirSync(dir, { recursive: true });

const covers = [
  ["cover-1", "源殇博客 Vercel 重构版", "#0f2027", "#2c5364", "#00a7eb"],
  ["cover-2", "Next.js App Router", "#141e30", "#243b55", "#4facfe"],
  ["cover-3", "Spring Cloud → Vercel", "#42275a", "#734b6d", "#f093fb"],
  ["cover-4", "Prisma + PostgreSQL", "#1d4350", "#a43931", "#ffb347"],
  ["cover-5", "Vercel Blob 图片管理", "#134e5e", "#71b280", "#a8ff78"],
  ["cover-6", "Java JUC 并发编程", "#3a1c71", "#d76d77", "#ffaf7b"],
  ["cover-7", "Vue 3 响应式原理", "#0b8793", "#360033", "#42e695"],
  ["cover-8", "MySQL 索引与执行计划", "#232526", "#414345", "#f7b733"],
  ["cover-9", "生活随笔", "#355c7d", "#6c5b7b", "#f8b195"],
];

for (const [name, title, c1, c2, accent] of covers) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c1}"/>
      <stop offset="1" stop-color="${c2}"/>
    </linearGradient>
    <radialGradient id="r" cx="0.85" cy="0.15" r="0.8">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.55"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="450" fill="url(#g)"/>
  <rect width="800" height="450" fill="url(#r)"/>
  <circle cx="700" cy="80" r="120" fill="none" stroke="${accent}" stroke-opacity="0.25" stroke-width="2"/>
  <circle cx="700" cy="80" r="70" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>
  <circle cx="90" cy="400" r="90" fill="${accent}" fill-opacity="0.10"/>
  <path d="M0 360 Q 200 300 400 360 T 800 360 L 800 450 L 0 450 Z" fill="#000" fill-opacity="0.18"/>
  <text x="60" y="210" fill="#ffffff" font-family="Microsoft YaHei, PingFang SC, Noto Sans SC, sans-serif" font-size="42" font-weight="700">${title}</text>
  <text x="62" y="262" fill="${accent}" font-family="Consolas, Monaco, monospace" font-size="18" letter-spacing="2">YUANSHANG BLOG · VERCEL EDITION</text>
  <rect x="60" y="292" width="64" height="4" rx="2" fill="${accent}"/>
</svg>`;
  writeFileSync(join(dir, `${name}.svg`), svg, "utf8");
}

console.log(`generated ${covers.length} covers in ${dir}`);
