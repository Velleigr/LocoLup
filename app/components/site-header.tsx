"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { MainPageContent } from "@/types/main-content";
import type { HeaderUser } from "@/types/header-user";
import "./site-header.css";

type HeaderContent = MainPageContent["header"];

function MenuIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path className="menuLine" d="M5 9h22" /><path className="menuLine" d="M5 16h22" /><path className="menuLine" d="M5 23h22" />
    </svg>
  );
}

function BackIcon() {
  return <svg viewBox="0 0 32 32" aria-hidden="true"><path className="menuLine" d="M18.5 7 9.5 16l9 9M10 16h14" /></svg>;
}

function UserAvatar({ user, compact = false }: { user: HeaderUser; compact?: boolean }) {
  return (
    <Link className={`headerUser ${compact ? "headerUserCompact" : ""}`} href="/account" aria-label={`Mở hồ sơ của ${user.displayName}`} title={user.displayName}>
      {user.avatarUrl ? (
        // Google and Supabase Storage avatars are remote user content.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" />
      ) : <span aria-hidden="true">{user.displayName.trim().charAt(0).toLocaleUpperCase("vi") || "L"}</span>}
    </Link>
  );
}

export default function SiteHeader({ content, user = null, alwaysCompact = false, hamburgerOnly = false }: { content: HeaderContent; user?: HeaderUser | null; alwaysCompact?: boolean;  hamburgerOnly?: boolean; }) {
  const [compact, setCompact] = useState(alwaysCompact);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (alwaysCompact) return;
    const update = () => setCompact(window.scrollY > 140 || window.innerWidth <= 800);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [alwaysCompact]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const navigation = content.navigation;
  const split = Math.ceil(navigation.length / 2);

  return (
    <>

      <header className={`globalHeader ${compact ? "globalHeaderCompact" : ""} ${hamburgerOnly ? "globalHeaderHamburgerOnly" : ""}`}>
      {!hamburgerOnly && (
        <>
          <nav className="globalNav globalNavLeft" aria-label={`${content.navigationLabel} 1`}>
            {navigation.slice(0, split).map((item) => (
              <a href={item.href} key={item.href}>{item.label}</a>
            ))}
          </nav>

          <Link href="/#top" className="globalBrand" aria-label={content.brandLabel}>
            <Image
              src={content.logo.src}
              alt={content.logo.alt}
              width={content.logo.width}
              height={content.logo.height}
              priority
            />
          </Link>

          <nav className="globalNav globalNavRight" aria-label={`${content.navigationLabel} 2`}>
            {navigation.slice(split).map((item) => (
              <a href={item.href} key={item.href}>{item.label}</a>
            ))}

            {user ? (
              <UserAvatar user={user} />
            ) : (
              <a className="globalHeaderAction" href={content.action.href}>
                {content.action.label}
              </a>
            )}
          </nav>

          {user && compact && !open && (
            <UserAvatar user={user} compact />
          )}
        </>
      )}

        {!open && (
          <button
            className="menuTrigger"
            type="button"
            aria-label={content.openMenuLabel}
            aria-expanded={false}
            aria-controls="site-menu"
            onClick={() => setOpen(true)}
          >
            <MenuIcon />
          </button>
        )}

      </header>
      <div className={`menuPanel ${open ? "menuPanelOpen" : ""}`} id="site-menu" aria-hidden={!open}>
        <button className="menuBackButton" type="button" aria-label={content.closeMenuLabel} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
          <BackIcon /><span>Quay lại</span>
        </button>
        <div className="menuPanelInner">
          <p>{content.menuTitle}</p>
          <nav aria-label={content.navigationLabel}>
            <a href="/" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
              <span>00</span>Trang chủ
            </a>
            {navigation.map((item, index) => (
              <a href={item.href} key={item.href} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
                <span>{String(index + 1).padStart(2, "0")}</span>{item.label}
              </a>
            ))}
            {!user && <a href={content.action.href} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
              <span>{String(navigation.length + 1).padStart(2, "0")}</span>{content.action.label}
            </a>}
          </nav>
        </div>
      </div>
    </>
  );
}
