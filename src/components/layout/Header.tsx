"use client";

import { MenuIcon, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import logo from "@/assets/logo.webp";
import type { SearchRecord } from "@/lib/search";
import useLockBodyScroll from "@/lib/useLockBodyScroll";

import Menu from "./Menu";
import SearchBox from "./SearchBox";

export default function Header({
  searchIndex,
}: {
  searchIndex: SearchRecord[];
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the mobile panels after navigating to another page.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  useLockBodyScroll(menuOpen);

  return (
    <header className="sticky top-0 z-50 flex w-full flex-col">
      <div className="relative">
        <div className="flex h-32 w-full flex-row items-center justify-between bg-sky-100 md:h-24 lg:h-20">
          <div className="h-full max-w-[50%] md:max-w-[30%]">
            <Link href="/" className="block h-full">
              <Image
                src={logo}
                priority
                sizes="(min-width: 768px) 30vw, 50vw"
                alt="Avatar Wiki home"
                className="h-full max-h-full w-auto object-contain drop-shadow-[0_-3px_3px_rgba(0,0,0,0.35)] md:ml-3 lg:ml-10"
              />
            </Link>
          </div>

          <div className="mr-12 ml-auto flex flex-row gap-3 lg:hidden">
            <button
              type="button"
              className="p-2"
              aria-label={searchOpen ? "Close search" : "Open search"}
              aria-expanded={searchOpen}
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen((open) => !open);
              }}
            >
              {searchOpen && !menuOpen ? <X /> : <Search />}
            </button>
            <button
              type="button"
              className="p-2"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => {
                setSearchOpen(false);
                setMenuOpen((open) => !open);
              }}
            >
              {menuOpen ? <X /> : <MenuIcon />}
            </button>
          </div>

          <div className="hidden lg:flex lg:grow lg:justify-end lg:gap-5">
            <SearchBox key={`desktop-${pathname}`} index={searchIndex} />
            <Menu />
          </div>
        </div>

        {menuOpen && (
          <div
            ref={menuRef}
            className="absolute top-full left-0 w-full bg-sky-100 pt-5 lg:hidden"
          >
            <Menu closeMenu={() => setMenuOpen(false)} />
          </div>
        )}
        {searchOpen && !menuOpen && (
          <div className="absolute top-full left-0 w-full bg-sky-100 pt-5 pb-5 lg:hidden">
            <div className="mx-15 flex">
              <SearchBox
                key={`mobile-${pathname}`}
                index={searchIndex}
                autoFocus
                onClose={() => setSearchOpen(false)}
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
