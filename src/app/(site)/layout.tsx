import { getNavbars, getWebConfig } from "@/lib/settings";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [config, navbars] = await Promise.all([getWebConfig(), getNavbars()]);

  return (
    <div className="site-shell">
      <SiteHeader
        name={config.name}
        logo={config.logo || "/logo.svg"}
        navbars={navbars}
      />
      <main className="site-main">{children}</main>
      <SiteFooter
        name={config.name}
        author={config.author || ""}
        recordNum={config.recordNum || ""}
        github={config.github || ""}
      />
    </div>
  );
}
