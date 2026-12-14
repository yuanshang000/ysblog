/**
 * 从原版 mogu_blog_v2 的 MySQL 数据库导入内容到 PostgreSQL（Prisma）。
 *
 * 用法：
 *   npm run db:push        # 先初始化目标库结构
 *   npm run db:seed        # 可选：先写入管理员/站点默认配置
 *   MYSQL_URL="mysql://user:pass@127.0.0.1:3306/mogu_blog" \
 *   DATABASE_URL="postgres://..." \
 *   npm run import:mysql
 *
 * 说明：
 * - 会按 uid upsert 分类、标签、文章、友链、导航、专题、参数。
 * - 管理员账号密码不会覆盖，默认账号密码仍由 seed 决定。
 * - 图片通过 t_file 表把 file_uid 解析成 URL（minio/七牛/本地优先）。
 */

import mysql from "mysql2/promise";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

try {
  process.loadEnvFile?.();
} catch {
  // ignore
}

const mysqlUrl = process.env.MYSQL_URL;
if (!mysqlUrl) {
  console.error("请先设置 MYSQL_URL，例如 mysql://user:pass@127.0.0.1:3306/mogu_blog");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("请设置目标库 DATABASE_URL（PostgreSQL）");
  process.exit(1);
}

const prisma = new PrismaClient();

function newUid() {
  return crypto.randomUUID().replace(/-/g, "");
}

function toDate(value, fallback = new Date()) {
  if (!value) return fallback;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return fallback;
  if (d.getFullYear() < 1970) return fallback;
  return d;
}

function num(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function str(value, fallback = "") {
  return value === null || value === undefined ? fallback : String(value);
}

async function main() {
  const conn = await mysql.createConnection({
    uri: mysqlUrl,
    dateStrings: true,
  });

  async function query(sql) {
    try {
      const [rows] = await conn.query(sql);
      return rows;
    } catch (error) {
      console.warn(`跳过查询失败：${sql.split(" ").slice(-1)[0]} (${error.code})`);
      return [];
    }
  }

  // 图片 uid -> URL
  const fileMap = new Map();
  const files = await query("SELECT * FROM t_file");
  for (const f of files) {
    const url = f.minio_url || f.qi_niu_url || f.pic_url;
    if (f.uid && url) fileMap.set(f.uid, url);
  }
  function resolveFile(value) {
    if (!value) return null;
    const v = String(value);
    if (/^https?:\/\//i.test(v)) return v;
    return fileMap.get(v) || null;
  }

  const summary = {};

  // 分类
  const sorts = await query("SELECT * FROM t_blog_sort");
  for (const r of sorts) {
    if (!r.uid) continue;
    const data = {
      sortName: str(r.sort_name, "未命名分类").slice(0, 255),
      content: r.content ? String(r.content).slice(0, 500) : null,
      status: num(r.status, 1),
      sort: num(r.sort, 0),
      clickCount: num(r.click_count, 0),
      createTime: toDate(r.create_time),
      updateTime: toDate(r.update_time),
    };
    await prisma.blogSort.upsert({
      where: { uid: r.uid },
      update: data,
      create: { uid: r.uid, ...data },
    });
  }
  summary.sorts = sorts.length;

  // 标签
  const tags = await query("SELECT * FROM t_tag");
  for (const r of tags) {
    if (!r.uid) continue;
    const data = {
      content: str(r.content, "未命名").slice(0, 1000),
      status: num(r.status, 1),
      clickCount: num(r.click_count, 0),
      sort: num(r.sort, 0),
      createTime: toDate(r.create_time),
      updateTime: toDate(r.update_time),
    };
    await prisma.tag.upsert({
      where: { uid: r.uid },
      update: data,
      create: { uid: r.uid, ...data },
    });
  }
  summary.tags = tags.length;

  // 文章
  const blogs = await query("SELECT * FROM t_blog");
  for (const r of blogs) {
    if (!r.uid) continue;
    const data = {
      title: str(r.title, "未命名文章").slice(0, 200),
      summary: r.summary ? String(r.summary).slice(0, 500) : null,
      content: str(r.content),
      tagUid: r.tag_uid || null,
      clickCount: num(r.click_count, 0),
      coverUrl: resolveFile(r.file_uid),
      status: num(r.status, 1),
      createTime: toDate(r.create_time),
      updateTime: toDate(r.update_time),
      adminUid: r.admin_uid || null,
      isOriginal: str(r.is_original, "1"),
      author: r.author || null,
      articlesPart: r.articles_part || null,
      blogSortUid: r.blog_sort_uid || null,
      level: num(r.level, 0),
      isPublish: str(r.is_publish, "1"),
      sort: num(r.sort, 0),
      type: num(r.type, 0),
      outsideLink: r.outside_link || null,
    };
    await prisma.blog.upsert({
      where: { uid: r.uid },
      update: data,
      create: { uid: r.uid, ...data },
    });
  }
  summary.blogs = blogs.length;

  // 友链
  const links = await query("SELECT * FROM t_link");
  for (const r of links) {
    if (!r.uid) continue;
    const data = {
      title: str(r.title, "友情链接").slice(0, 255),
      summary: r.summary ? String(r.summary).slice(0, 500) : null,
      url: str(r.url).slice(0, 1024),
      clickCount: num(r.click_count, 0),
      createTime: toDate(r.create_time),
      updateTime: toDate(r.update_time),
      status: num(r.status, 1),
      sort: num(r.sort, 0),
      linkStatus: num(r.link_status, 1),
      email: r.email || null,
    };
    await prisma.link.upsert({
      where: { uid: r.uid },
      update: data,
      create: { uid: r.uid, ...data },
    });
  }
  summary.links = links.length;

  // 站点配置
  const webConfigs = await query("SELECT * FROM t_web_config");
  const wc = webConfigs[0];
  if (wc) {
    const data = {
      name: str(wc.name, "源殇博客").slice(0, 255),
      title: wc.title || null,
      summary: wc.summary || null,
      keyword: wc.keyword || null,
      author: wc.author || null,
      recordNum: wc.record_num || null,
      logo: resolveFile(wc.logo) || wc.logo || null,
      github: wc.github || null,
      gitee: wc.gitee || null,
      qqNumber: wc.qq_number || null,
      qqGroup: wc.qq_group || null,
      weChat: wc.we_chat || null,
      email: wc.email || null,
      showList: wc.show_list || "",
      status: num(wc.status, 1),
      createTime: toDate(wc.create_time),
      updateTime: toDate(wc.update_time),
    };
    const existing = await prisma.webConfig.findFirst();
    if (existing) {
      await prisma.webConfig.update({ where: { uid: existing.uid }, data });
    } else {
      await prisma.webConfig.create({
        data: { uid: wc.uid || newUid(), ...data },
      });
    }
    summary.webConfig = 1;
  }

  // 导航栏
  const navbars = await query("SELECT * FROM t_web_navbar");
  for (const r of navbars) {
    if (!r.uid) continue;
    if (r.url === "/messageBoard") continue;
    const data = {
      name: str(r.name, "导航").slice(0, 255),
      navbarLevel: num(r.navbar_level, 1),
      summary: r.summary || null,
      parentUid: r.parent_uid || null,
      url: str(r.url, "/").slice(0, 765),
      icon: r.icon || null,
      isShow: num(r.is_show, 1),
      isJumpExternalUrl: num(r.is_jump_external_url, 0),
      sort: num(r.sort, 0),
      status: num(r.status, 1),
    };
    await prisma.webNavbar.upsert({
      where: { uid: r.uid },
      update: data,
      create: { uid: r.uid, ...data },
    });
  }
  summary.navbars = navbars.length;

  // 系统参数
  const params = await query("SELECT * FROM t_sys_params");
  for (const r of params) {
    if (!r.params_key) continue;
    await prisma.sysParams.upsert({
      where: { paramsKey: r.params_key },
      update: {
        paramsValue: r.params_value ?? "",
        paramsName: r.params_name || r.params_key,
        status: num(r.status, 1),
      },
      create: {
        uid: r.uid || newUid(),
        paramsType: str(r.params_type, "1"),
        paramsName: r.params_name || r.params_key,
        paramsKey: r.params_key,
        remark: r.remark || null,
        paramsValue: r.params_value ?? "",
        status: num(r.status, 1),
        sort: num(r.sort, 0),
      },
    });
  }
  summary.params = params.length;

  // 专题
  const subjects = await query("SELECT * FROM t_subject");
  for (const r of subjects) {
    if (!r.uid) continue;
    const data = {
      title: str(r.subject_name, "专题").slice(0, 255),
      summary: r.summary ? String(r.summary).slice(0, 500) : null,
      coverUrl: resolveFile(r.file_uid),
      status: num(r.status, 1),
      sort: num(r.sort, 0),
      clickCount: num(r.click_count, 0),
      createTime: toDate(r.create_time),
      updateTime: toDate(r.update_time),
    };
    await prisma.subject.upsert({
      where: { uid: r.uid },
      update: data,
      create: { uid: r.uid, ...data },
    });
  }
  const subjectItems = await query("SELECT * FROM t_subject_item");
  for (const r of subjectItems) {
    if (!r.uid || !r.subject_uid || !r.blog_uid) continue;
    const data = {
      subjectUid: r.subject_uid,
      blogUid: r.blog_uid,
      sort: num(r.sort, 0),
      status: num(r.status, 1),
      createTime: toDate(r.create_time),
    };
    await prisma.subjectItem.upsert({
      where: { uid: r.uid },
      update: data,
      create: { uid: r.uid, ...data },
    });
  }
  summary.subjects = subjects.length;

  // 管理员资料（不覆盖密码）
  const admins = await query("SELECT * FROM t_admin");
  const oldAdmin = admins[0];
  if (oldAdmin) {
    const profile = {
      nickName: oldAdmin.nick_name || null,
      avatar: resolveFile(oldAdmin.avatar) || (oldAdmin.avatar || null),
      email: oldAdmin.email || null,
      gender: oldAdmin.gender || null,
      mobile: oldAdmin.mobile || null,
      summary: oldAdmin.summary || null,
      qqNumber: oldAdmin.qq_number || null,
      weChat: oldAdmin.we_chat || null,
      occupation: oldAdmin.occupation || null,
      github: oldAdmin.github || null,
      gitee: oldAdmin.gitee || null,
      personResume: oldAdmin.person_resume || null,
    };
    const existingAdmin = await prisma.admin.findFirst();
    if (existingAdmin) {
      await prisma.admin.update({
        where: { uid: existingAdmin.uid },
        data: profile,
      });
    } else {
      await prisma.admin.create({
        data: {
          uid: oldAdmin.uid || newUid(),
          userName: oldAdmin.user_name || "admin",
          passWord: await bcrypt.hash("admin123", 10),
          ...profile,
          status: 1,
        },
      });
    }
    summary.admin = 1;
  }

  await conn.end();

  console.log("导入完成：", summary);
  console.log("提示：旧管理员的密码不会被覆盖，请使用 seed 的 admin / admin123 或自行更新密码。");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
