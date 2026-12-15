import type { ReactNode } from "react";

export default function Section({ children }: { children: ReactNode }) {
  return (
    <section className="mx-5 font-[verdana]">
      <div className="mx-auto max-w-full md:w-xl lg:w-6xl">{children}</div>
    </section>
  );
}
