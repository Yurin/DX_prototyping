import type { ReactNode } from "react";

export default function SectionTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-3">
      <h2 className="text-xl font-bold text-ink">{title}</h2>
      {children ? <p className="mt-1 text-sm text-ink/70">{children}</p> : null}
    </div>
  );
}
