import Link from "next/link";

import { FRANCHISE_GROUPS } from "@/components/home/franchise-groups";
import { CATEGORY_TILES } from "@/lib/nav";

export default function Footer() {
  const links = [
    ...CATEGORY_TILES.filter((t) => t.href !== "/category/games"),
    ...FRANCHISE_GROUPS,
  ];

  return (
    <footer className="page-x border-t border-sky-200 bg-sky-200/60 pt-6 pb-[max(4.5rem,env(safe-area-inset-bottom,0px))] text-sm">
      <nav aria-label="Footer" className="mx-auto max-w-3xl">
        <ul className="flex flex-wrap justify-center gap-x-4">
          {[{ href: "/", label: "Home" }, ...links].map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="flex min-h-11 items-center hover:underline"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-2 text-center text-xs text-sky-950/70">
        A fan-made wiki about James Cameron&apos;s Avatar.
      </p>
    </footer>
  );
}
