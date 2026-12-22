import type { ReactNode } from "react";

/** Notice shown in place of a feature that is not open yet. */
export function OpeningSoon({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-field border border-border bg-bg p-4 text-center">
      <p className="font-bold text-fg">{title}</p>
      <p className="mt-1 text-sm text-fg-muted">{children}</p>
    </div>
  );
}
