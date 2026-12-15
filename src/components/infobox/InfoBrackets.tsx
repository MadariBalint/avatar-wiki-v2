import type { ReactNode } from "react";

export default function InfoBrackets({ children }: { children: ReactNode }) {
  return <span className="ml-1 text-xs font-thin italic">({children})</span>;
}
