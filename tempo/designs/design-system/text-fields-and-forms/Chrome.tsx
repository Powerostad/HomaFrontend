import type { ReactNode } from "react";

export function Page({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <main lang="fa" dir="rtl" className="min-h-full bg-surface-page text-content-primary">
      <header className="border-b border-border-subtle px-10 py-4 text-sm font-medium">
        هما <span className="px-2 text-content-muted">/</span> سیستم طراحی
      </header>
      <div className="space-y-6 p-10">
        <div className="max-w-2xl space-y-3">
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="text-sm leading-7 text-content-secondary">{description}</p>
        </div>
        {children}
      </div>
    </main>
  );
}

export function Sample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-xl border border-border-subtle bg-surface-default p-5">
      <div dir="ltr" className="text-xs text-content-secondary">{label}</div>
      {children}
    </section>
  );
}
