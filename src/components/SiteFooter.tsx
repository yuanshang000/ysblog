type Props = {
  name: string;
  author: string;
  recordNum: string;
  github: string;
};

export default function SiteFooter({ name, author, recordNum, github }: Props) {
  const year = new Date().getFullYear();
  return (
    <footer>
      <p>
        Copyright © {year} {name}
        {author ? ` · ${author}` : ""}
        {github ? (
          <>
            {" · "}
            <a href={github} target="_blank" rel="noopener noreferrer">
              开源仓库
            </a>
          </>
        ) : null}
      </p>
      <p className="footer-declaration">
        声明：本站为参考 Gitee 项目{" "}
        <a
          href="https://gitee.com/moxi159753/mogu_blog_v2"
          target="_blank"
          rel="noopener noreferrer"
        >
          mogu_blog_v2
        </a>
        （作者：陌溪）进行的重构版本，感谢原项目。
      </p>
      <p>
        Powered by Next.js + Prisma · Deployed on Vercel
        {recordNum ? (
          <>
            {" · "}
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noopener noreferrer"
            >
              {recordNum}
            </a>
          </>
        ) : null}
      </p>
    </footer>
  );
}
