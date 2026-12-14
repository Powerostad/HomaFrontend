import type { ReactNode } from "react";

export function Gallery({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section lang="fa" dir="rtl" className="min-h-full bg-surface-page text-content-primary">
      <header className="border-b border-border-subtle px-8 py-4 text-sm font-medium">هما · سیستم طراحی</header>
      <div className="space-y-5 p-8">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="max-w-xl text-sm leading-7 text-content-secondary">{description}</p>
        <div className="rounded-lg border border-border-subtle bg-surface-default p-6">{children}</div>
      </div>
    </section>
  );
}

export function Sample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-2">
      <code dir="ltr" className="text-xs text-content-secondary">{label}</code>
      {children}
    </div>
  );
}
