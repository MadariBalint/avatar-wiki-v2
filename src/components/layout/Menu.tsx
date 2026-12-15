import Link from "next/link";

import { MENU_LINKS } from "@/lib/categories";

export default function Menu({ closeMenu }: { closeMenu?: () => void }) {
  return (
    <nav
      aria-label="Main"
      className="mb-10 flex flex-col items-center gap-4 lg:mr-10 lg:mb-0 lg:flex-row lg:py-1"
    >
      {MENU_LINKS.map((link) => (
        <Link
          key={link.href}
          className="px-5 py-1 transition-all duration-200 hover:rounded-md hover:bg-sky-600/20 hover:shadow-md"
          onClick={closeMenu}
          href={link.href}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
