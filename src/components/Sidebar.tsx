import Link from "next/link";
import { getBlogPage, getHotBlogs, getHotTags, getLinks } from "@/lib/queries";
import { getParams, getWebConfig } from "@/lib/settings";
import BlogLink from "./BlogLink";
import FriendLinks from "./FriendLinks";

function truncate(text: string, len: number) {
  return text.length > len ? `${text.slice(0, len)}…` : text;
}

function contactKeys(showList: string | null): Set<string> | null {
  if (!showList) return null;
  const keys = showList
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return keys.length ? new Set(keys) : null;
}

export default async function Sidebar() {
  const params = await getParams();
  const hotTagCount = Number(params.HOT_TAG_COUNT || 20);
  const hotBlogCount = Number(params.BLOG_HOT_COUNT || 5);
  const linkCount = Number(params.FRIENDLY_LINK_COUNT || 10);

  const [config, hotTags, hotBlogs, links, third, fourth] = await Promise.all([
    getWebConfig(),
    getHotTags(hotTagCount),
    getHotBlogs(hotBlogCount),
    getLinks(linkCount),
    getBlogPage({ level: 3, pageSize: 3, useSort: true }),
    getBlogPage({ level: 4, pageSize: 5, useSort: true }),
  ]);

  const visible = contactKeys(config.showList);
  const show = (key: string) => !visible || visible.has(key);
  const hotFirst = hotBlogs[0];
  const hotRest = hotBlogs.slice(1);
  const fourthFirst = fourth.records[0];
  const fourthRest = fourth.records.slice(1);

  return (
    <div className="sidebar">
      {hotTags.length > 0 && (
        <div className="cloud">
          <h2 className="hometitle">标签云</h2>
          <ul>
            {hotTags.map((tag) => (
              <Link key={tag.uid} href={`/list?tagUid=${tag.uid}`}>
                {tag.content}
              </Link>
            ))}
          </ul>
        </div>
      )}

      {(show("qqGroup") && config.qqGroup) ||
      (show("qq") && config.qqNumber) ||
      (show("email") && config.email) ||
      (show("weChat") && config.weChat) ||
      (show("github") && config.github) ||
      (show("gitee") && config.gitee) ? (
        <div className="guanzhu" id="follow-us">
          <h2 className="hometitle">关注我们 么么哒！</h2>
          <ul>
            {show("qqGroup") && config.qqGroup && (
              <li className="qqGroup">
                <a href="#follow-us">
                  <span>QQ群</span>
                  {config.qqGroup}
                </a>
              </li>
            )}
            {show("qq") && config.qqNumber && (
              <li className="qq">
                <a
                  href={`tencent://AddContact/?fromId=50&fromSubId=1&subcmd=all&uin=${config.qqNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>QQ号</span>
                  {config.qqNumber}
                </a>
              </li>
            )}
            {show("email") && config.email && (
              <li className="email">
                <a href={`mailto:${config.email}`}>
                  <span>邮箱帐号</span>
                  {config.email}
                </a>
              </li>
            )}
            {show("weChat") && config.weChat && (
              <li className="wxgzh">
                <a href="#follow-us">
                  <span>微信号</span>
                  {config.weChat}
                </a>
              </li>
            )}
            {show("github") && config.github && (
              <li className="github">
                <a href={config.github} target="_blank" rel="noopener noreferrer">
                  <span>Github</span>
                  {config.github}
                </a>
              </li>
            )}
            {show("gitee") && config.gitee && (
              <li className="gitee">
                <a href={config.gitee} target="_blank" rel="noopener noreferrer">
                  <span>Gitee</span>
                  {config.gitee}
                </a>
              </li>
            )}
          </ul>
        </div>
      ) : null}

      {third.records.length > 0 && (
        <div className="zhuanti">
          <h2 className="hometitle">特别推荐</h2>
          <ul>
            {third.records.map((blog) => (
              <li key={blog.uid}>
                <BlogLink blog={blog}>
                  <i>
                    <img
                      src={blog.photoUrl || "/static/images/blank.jpg"}
                      alt={blog.title}
                      loading="lazy"
                    />
                  </i>
                  <p>
                    {truncate(blog.title, 30)}
                    <span>阅读</span>
                  </p>
                </BlogLink>
              </li>
            ))}
          </ul>
        </div>
      )}

      {fourth.records.length > 0 && (
        <div className="tuijian">
          <h2 className="hometitle">推荐文章</h2>
          {fourthFirst && (
            <ul className="tjpic">
              <i>
                <BlogLink blog={fourthFirst}>
                  <img
                    src={fourthFirst.photoUrl || "/static/images/blank.jpg"}
                    alt={fourthFirst.title}
                  />
                </BlogLink>
              </i>
              <p>
                <BlogLink blog={fourthFirst}>{fourthFirst.title}</BlogLink>
              </p>
            </ul>
          )}
          <ul className="sidenews">
            {fourthRest.map((blog) => (
              <li key={blog.uid}>
                <i>
                  <BlogLink blog={blog}>
                    <img
                      src={blog.photoUrl || "/static/images/blank.jpg"}
                      alt={blog.title}
                      loading="lazy"
                    />
                  </BlogLink>
                </i>
                <p>
                  <BlogLink blog={blog}>{blog.title}</BlogLink>
                </p>
                <span>{blog.createTime}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {hotBlogs.length > 0 && (
        <div className="tuijian">
          <h2 className="hometitle">点击排行</h2>
          {hotFirst && (
            <ul className="tjpic">
              <i>
                <BlogLink blog={hotFirst}>
                  <img
                    src={hotFirst.photoUrl || "/static/images/blank.jpg"}
                    alt={hotFirst.title}
                  />
                </BlogLink>
              </i>
              <p>
                <BlogLink blog={hotFirst}>{hotFirst.title}</BlogLink>
              </p>
            </ul>
          )}
          <ul className="sidenews">
            {hotRest.map((blog) => (
              <li key={blog.uid}>
                <i>
                  <BlogLink blog={blog}>
                    <img
                      src={blog.photoUrl || "/static/images/blank.jpg"}
                      alt={blog.title}
                      loading="lazy"
                    />
                  </BlogLink>
                </i>
                <p>
                  <BlogLink blog={blog}>{blog.title}</BlogLink>
                </p>
                <span>{blog.createTime}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {links.length > 0 && (
        <div className="links">
          <h2 className="hometitle">友情链接</h2>
          <ul>
            {links.map((link) => (
              <li key={link.uid}>
                <FriendLinks link={link} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
