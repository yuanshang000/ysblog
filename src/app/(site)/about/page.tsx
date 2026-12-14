import ArticleBody from "@/components/ArticleBody";
import ContactCard from "@/components/ContactCard";
import PageBanner from "@/components/PageBanner";
import { renderContent } from "@/lib/content";
import { getAboutAdmin } from "@/lib/queries";
import { getWebConfig } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata = { title: "关于我" };

export default async function AboutPage() {
  const [admin, config] = await Promise.all([
    getAboutAdmin(),
    getWebConfig(),
  ]);

  const resume = renderContent(admin?.personResume);
  const avatar = admin?.avatar || "/static/images/defaultAvatar.png";

  return (
    <div className="container" style={{ marginTop: 80 }}>
      <PageBanner
        title="关于我"
        subtitle={config.summary || "你好，很高兴认识你"}
      />
      <div className="news_infos">
        <div className="newsview" style={{ padding: 30 }}>
          <p
            style={{
              background: "#f7fbfd",
              borderLeft: "4px solid #00a7eb",
              padding: "10px 14px",
              color: "#566573",
              fontSize: 13,
              lineHeight: 1.8,
              marginBottom: 20,
            }}
          >
            声明：源殇博客为参考 Gitee 项目{" "}
            <a
              href="https://gitee.com/moxi159753/mogu_blog_v2"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#00a7eb" }}
            >
              mogu_blog_v2
            </a>{" "}
            进行的重构版本。
          </p>
          {resume ? (
            <ArticleBody html={resume} />
          ) : (
            <div className="mogu-empty">
              还没有填写个人简介，请到后台「关于我」中完善~
            </div>
          )}
        </div>
      </div>

      <div className="sidebar mogu-about-sidebar">
        <div className="about">
          <p className="avatar">
            <img src={avatar} alt={admin?.nickName || config.author || "博主"} />
          </p>
          <p className="abname">{admin?.nickName || config.author || config.name}</p>
          <p className="abposition">{admin?.occupation || "热爱分享的程序员"}</p>
          <p className="abtext">
            {admin?.summary ||
              "一个热爱技术、喜欢记录与分享的开发者。欢迎浏览我的文章。"}
          </p>
        </div>
        <ContactCard config={config} />
      </div>
    </div>
  );
}
