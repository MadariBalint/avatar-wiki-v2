"use client";

import { ChevronDown, MenuIcon, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import logo from "@/assets/logo.webp";
import { MENU_LINKS } from "@/lib/categories";
import { CATEGORY_TILES, FILM_TILES } from "@/lib/nav";
import type { SearchRecord } from "@/lib/search";
import useLockBodyScroll from "@/lib/useLockBodyScroll";

import SearchBox from "./SearchBox";

export default function Header({
  searchIndex,
}: {
  searchIndex: SearchRecord[];
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  // Close the menu after navigating to another page.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  useLockBodyScroll(menuOpen);

  return (
    <header className="page-x sticky top-0 z-50 flex h-(--header-h) w-full items-center gap-2 border-b border-sky-200 bg-sky-100 pt-[env(safe-area-inset-top,0px)] md:gap-4">
      <Link href="/" onClick={close} className="block h-11 w-20 shrink-0">
        {/* The logo file has wide empty margins, so it is drawn larger than its box. */}
        <Image
          src={logo}
          priority
          sizes="150px"
          alt="Avatar Wiki home"
          className="-mt-5 -ml-8 h-21 w-36 max-w-none object-contain drop-shadow-[0_0_2px_rgba(3,72,110,0.55)]"
        />
      </Link>

      <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
        {MENU_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={close}
            aria-current={pathname === link.href ? "page" : undefined}
            className="flex h-11 items-center rounded-xl px-3 text-sm hover:bg-sky-200 aria-[current=page]:bg-sky-200"
          >
            {link.label}
          </Link>
        ))}
        <button
          type="button"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-11 items-center gap-1 rounded-xl px-3 text-sm hover:bg-sky-200"
        >
          More <ChevronDown size={16} aria-hidden />
        </button>
      </nav>

      <div className="flex min-w-0 grow justify-end">
        <div className="flex w-full min-w-0 lg:max-w-80">
          <SearchBox key={pathname} index={searchIndex} />
        </div>
      </div>

      <button
        type="button"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl lg:hidden"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X aria-hidden /> : <MenuIcon aria-hidden />}
      </button>

      {menuOpen && (
        <div className="page-x fixed inset-x-0 top-(--header-h) bottom-0 overflow-y-auto overscroll-contain bg-sky-100 pt-4 pb-[max(2rem,env(safe-area-inset-bottom,0px))]">
          <nav aria-label="All categories" className="mx-auto max-w-2xl">
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {[...CATEGORY_TILES, ...FILM_TILES].map((tile) => (
                <li key={tile.href}>
                  <Link
                    href={tile.href}
                    onClick={close}
                    className="flex min-h-13 items-center gap-2 rounded-2xl bg-white p-2 text-sm"
                  >
                    <Image
                      src={tile.icon}
                      alt=""
                      sizes="36px"
                      className="h-9 w-9 shrink-0 rounded-full object-cover"
                    />
                    <span className="min-w-0">{tile.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
