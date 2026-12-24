import type { ReactNode } from "react";

/**
 * One label/value row of an info box. Pass `items` for a list (rendered with
 * bullets when there is more than one) or `children` for a single value.
 * Shared by every info box (replaces the old per-type *InfoBoxRow files).
 */
export default function InfoBoxRow({
  label,
  items,
  children,
}: {
  label: string;
  items?: ReactNode[];
  children?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-2 py-2">
      <div className="text-sky-900/80">{label}</div>
      <div className="min-w-0 break-words">
        {items ? (
          <ul className={items.length > 1 ? "list-disc pl-5" : "list-none"}>
            {items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        ) : (
          <span>{children}</span>
        )}
      </div>
    </div>
  );
}
