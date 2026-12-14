import type { ReactNode } from "react";

export function Gallery({
  eyebrow = "هما · سیستم طراحی",
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main lang="fa" dir="rtl" className="min-h-full bg-surface-page text-content-primary">
      <header className="border-b border-border-subtle px-10 py-4 text-sm font-medium">
        {eyebrow}
      </header>
      <div className="space-y-6 p-10">
        <div className="space-y-3">
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="max-w-3xl text-sm leading-7 text-content-secondary">{description}</p>
        </div>
        {children}
      </div>
    </main>
  );
}

export function Sample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <code dir="ltr" className="text-xs text-content-secondary">{label}</code>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

export function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-6 rounded-xl border border-border-subtle bg-surface-default p-6">
      {children}
    </div>
  );
}

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-lg border border-border-subtle bg-surface-default p-4">
      <strong className="block text-2xl">{value}</strong>
      <span className="mt-1 block text-sm text-content-secondary">{label}</span>
    </div>
  );
}
