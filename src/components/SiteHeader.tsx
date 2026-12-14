"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { NavbarNode } from "@/lib/types";

type Props = {
  name: string;
  logo: string | null;
  navbars: NavbarNode[];
};

export default function SiteHeader({ name, logo, navbars }: Props) {
  const pathname = usePathname();
  const [showHead, setShowHead] = useState(false);

  function isActive(url: string) {
    if (url === "/") return pathname === "/";
    return pathname.startsWith(url);
  }

  return (
    <header className="header-navigation slideDown" id="header">
      <nav>
        <div className="logo">
          <Link href="/" className="mogu-logo-link">
            {logo && <img src={logo} alt={name} className="mogu-logo-img" />}
            {name}
          </Link>
        </div>

        <h2
          id="mnavh"
          onClick={() => setShowHead((v) => !v)}
          className={showHead ? "open" : ""}
        >
          <span className="navicon" />
        </h2>

        <ul id="starlist" style={showHead ? { display: "block" } : undefined}>
          {navbars.map((item) => (
            <li key={item.uid} className={isActive(item.url) ? "selected" : ""}>
              {item.children.length > 0 ? (
                <>
                  <span className="el-dropdown-link">
                    {item.name} <i className="el-icon-arrow-down el-icon--right" />
                  </span>
                  <ul className="sub">
                    {item.children.map((child) => (
                      <li key={child.uid}>
                        {child.isJumpExternalUrl === 1 ? (
                          <a
                            href={child.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {child.name}
                          </a>
                        ) : (
                          <Link
                            href={child.url}
                            onClick={() => setShowHead(false)}
                          >
                            {child.name}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </>
              ) : item.isJumpExternalUrl === 1 ? (
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.name}
                </a>
              ) : (
                <Link href={item.url} onClick={() => setShowHead(false)}>
                  {item.name}
                </Link>
              )}
            </li>
          ))}
        </ul>

        <div className="mogu-header-actions">
          <Link href="/admin" className="mogu-user-link" title="站点管理">
            <img
              src="/static/images/defaultAvatar.png"
              alt="管理"
              className="mogu-avatar"
            />
            <span>管理</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
