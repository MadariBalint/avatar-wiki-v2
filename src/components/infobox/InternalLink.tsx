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
      className="text-sky-600 no-underline hover:underline"
      href={`/${href}`}
    >
      {children}
    </Link>
  );
}
