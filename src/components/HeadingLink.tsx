"use client";

import { Check, Link as LinkIcon } from "lucide-react";
import { useState } from "react";

/** Copies the address of one section of an article. */
export default function HeadingLink({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const url = new URL(window.location.href);
    url.hash = id;
    window.history.replaceState(null, "", url);
    try {
      await navigator.clipboard.writeText(url.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard: the address bar now holds the link.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label="Copy link to this section"
      className="not-prose ml-1 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl align-middle text-sky-800/60 hover:bg-sky-200 hover:text-sky-900"
    >
      {copied ? (
        <Check size={18} aria-hidden />
      ) : (
        <LinkIcon size={18} aria-hidden />
      )}
      <span role="status" className="sr-only">
        {copied ? "Link copied" : ""}
      </span>
    </button>
  );
}
