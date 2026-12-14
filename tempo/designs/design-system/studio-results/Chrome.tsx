import type { CSSProperties, ReactNode } from "react";

export function Page({
  eyebrow = "هما · استودیو",
  title,
  description,
  note,
  children,
  className = "",
  style,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  note?: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <main lang="fa" dir="rtl" className={`min-h-full w-full bg-surface-page text-content-primary ${className}`} style={style}>
      <header className="border-b border-border-subtle px-8 py-4 text-sm font-medium">{eyebrow}</header>
      <div className="space-y-6 p-8">
        <div className="space-y-3">
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="max-w-3xl text-sm leading-7 text-content-secondary">{description}</p>
          {note}
        </div>
        {children}
      </div>
    </main>
  );
}

export function Surface({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-5 rounded-xl border border-border-subtle bg-surface-default p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function Sample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-3">
      <code dir="ltr" className="text-xs text-content-secondary">{label}</code>
      {children}
    </div>
  );
}

export function FixtureNote({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border border-border-subtle bg-surface-muted px-4 py-3 text-sm leading-6 text-content-secondary">{children}</p>;
}
