import type { ReactNode } from "react";

export function Page({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main lang="fa" dir="rtl" className="min-h-full bg-surface-page text-content-primary">
      <header className="border-b border-border-subtle px-10 py-4 text-sm font-medium">هما · سیستم طراحی</header>
      <div className="space-y-6 p-10">
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="text-sm leading-7 text-content-secondary">{description}</p>
        </div>
        {children}
      </div>
    </main>
  );
}

export function Surface({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-lg border border-border-subtle bg-surface-default p-6">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function Sample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-3">
      <code dir="ltr" className="text-xs text-content-secondary">{label}</code>
      {children}
    </div>
  );
}
