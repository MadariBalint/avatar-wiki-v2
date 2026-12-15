import Link from "next/link";
import type { ReactNode } from "react";

export default function InternalLink({
  href,
  children,
}: {
  /** An entry id, e.g. "jake-sully". */
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      className="text-sky-950 underline hover:no-underline"
      href={`/${href}`}
    >
      {children}
    </Link>
  );
}
