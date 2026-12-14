import { prisma } from "./db";
import type { WebConfig } from "@prisma/client";
import type { NavbarNode } from "./types";

export type { NavbarNode };

const epoch = new Date(0);

export const DEFAULT_WEB_CONFIG: WebConfig = {
  uid: "default-web-config",
  logo: "/logo.svg",
  name: "源殇博客",
  summary: "源殇博客 —— 一个专注于技术分享与记录的个人博客，欢迎交流学习。",
  keyword: "源殇博客,源殇,Java,Spring,Vue,Next.js,技术分享",
  author: "源殇",
  recordNum: "",
  status: 1,
  createTime: epoch,
  updateTime: epoch,
  title: "源殇博客 - 专注于技术分享的博客",
  github: "",
  gitee: "",
  qqNumber: "",
  qqGroup: "",
  weChat: "",
  email: "",
  showList: "qqGroup,qq,email,weChat,github,gitee",
};

export const DEFAULT_PARAMS: Record<string, string> = {
  BLOG_NEW_COUNT: "10",
  BLOG_FIRST_COUNT: "5",
  BLOG_SECOND_COUNT: "2",
  BLOG_THIRD_COUNT: "3",
  BLOG_FOURTH_COUNT: "5",
  BLOG_HOT_COUNT: "5",
  HOT_TAG_COUNT: "20",
  FRIENDLY_LINK_COUNT: "30",
};

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    console.error("[settings] database unavailable:", (error as Error).message);
    return fallback;
  }
}

export async function getWebConfig(): Promise<WebConfig> {
  return safe(
    async () =>
      (await prisma.webConfig.findFirst({ where: { status: 1 } })) ??
      DEFAULT_WEB_CONFIG,
    DEFAULT_WEB_CONFIG
  );
}

export async function getParams(): Promise<Record<string, string>> {
  return safe(async () => {
    const rows = await prisma.sysParams.findMany({ where: { status: 1 } });
    if (!rows.length) return { ...DEFAULT_PARAMS };
    return rows.reduce<Record<string, string>>((acc, row) => {
      if (row.paramsKey) acc[row.paramsKey] = row.paramsValue ?? "";
      return acc;
    }, { ...DEFAULT_PARAMS });
  }, { ...DEFAULT_PARAMS });
}

export async function getNavbars(): Promise<NavbarNode[]> {
  return safe(async () => {
    const rows = await prisma.webNavbar.findMany({
      where: { status: 1, isShow: 1 },
      orderBy: [{ sort: "asc" }, { createTime: "asc" }],
    });
    if (!rows.length) {
      return [
        { uid: "home", name: "首页", url: "/", icon: null, sort: 0, isJumpExternalUrl: 0, children: [] },
        { uid: "classify", name: "分类", url: "/classify", icon: null, sort: 1, isJumpExternalUrl: 0, children: [] },
        { uid: "tag", name: "标签", url: "/tag", icon: null, sort: 2, isJumpExternalUrl: 0, children: [] },
        { uid: "sort", name: "归档", url: "/sort", icon: null, sort: 3, isJumpExternalUrl: 0, children: [] },
        { uid: "about", name: "关于", url: "/about", icon: null, sort: 4, isJumpExternalUrl: 0, children: [] },
      ];
    }
    const map = new Map<string, NavbarNode>();
    rows.forEach((r) =>
      map.set(r.uid, {
        uid: r.uid,
        name: r.name,
        url: r.url,
        icon: r.icon,
        sort: r.sort,
        isJumpExternalUrl: r.isJumpExternalUrl,
        children: [],
      })
    );
    const roots: NavbarNode[] = [];
    rows.forEach((r) => {
      const node = map.get(r.uid)!;
      if (r.parentUid && map.has(r.parentUid)) {
        map.get(r.parentUid)!.children.push(node);
      } else {
        roots.push(node);
      }
    });
    return roots;
  }, []);
}
