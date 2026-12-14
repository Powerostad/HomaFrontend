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
      <header className="border-b border-border-subtle px-8 py-4 text-sm font-medium">
        هما · سیستم طراحی
      </header>
      <div className="space-y-6 p-8">
        <div className="space-y-3">
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="max-w-3xl text-sm leading-7 text-content-secondary">{description}</p>
        </div>
        {children}
      </div>
    </main>
  );
}

export function Panel({ children }: { children: ReactNode }) {
  return <section className="grid gap-5 rounded-xl border border-border-subtle bg-surface-default p-5">{children}</section>;
}

export function Sample({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-3">
      <h2 className="text-sm font-semibold text-content-primary">{title}</h2>
      {children}
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border border-border-subtle bg-surface-page p-4 text-sm leading-6 text-content-secondary">{children}</p>;
}
