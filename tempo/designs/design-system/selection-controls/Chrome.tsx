import type { ReactNode } from "react";

export function PageFrame({ children }: { children: ReactNode }) {
  return (
    <main lang="fa" dir="rtl" className="min-h-full bg-surface-page text-content-primary">
      <header className="border-b border-border-subtle px-10 py-4 text-sm font-medium">
        هما <span className="px-2 text-content-muted">/</span> سیستم طراحی
      </header>
      <div className="space-y-6 p-10">{children}</div>
    </main>
  );
}

export function PageTitle({ title, description }: { title: string; description: string }) {
  return (
    <div className="max-w-2xl space-y-3">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="text-sm leading-7 text-content-secondary">{description}</p>
    </div>
  );
}

export function DemoCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-xl border border-border-subtle bg-surface-default p-6">
      <h2 className="text-sm font-semibold">{label}</h2>
      {children}
    </section>
  );
}

export function ControlRow({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-6">{children}</div>;
}
