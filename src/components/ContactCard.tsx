import type { WebConfig } from "@prisma/client";

function visibleKeys(showList: string | null): Set<string> | null {
  if (!showList) return null;
  const keys = showList
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return keys.length ? new Set(keys) : null;
}

export default function ContactCard({ config }: { config: WebConfig }) {
  const visible = visibleKeys(config.showList);
  const show = (key: string) => !visible || visible.has(key);
  const hasContact =
    (show("qqGroup") && config.qqGroup) ||
    (show("qq") && config.qqNumber) ||
    (show("email") && config.email) ||
    (show("weChat") && config.weChat) ||
    (show("github") && config.github) ||
    (show("gitee") && config.gitee);
  if (!hasContact) return null;
  return (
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
  );
}
