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
    <main lang="fa" dir="rtl" className="w-full min-h-full bg-surface-page text-content-primary">
      <header className="border-b border-border-subtle px-8 py-4 text-sm font-medium">
        هما · سیستم طراحی
      </header>
      <div className="space-y-7 p-8">
        <div className="max-w-3xl space-y-3">
          <p dir="ltr" className="text-[11px] font-semibold tracking-[0.18em] text-editorial-accent">
            ACCOUNT · AUTHENTICATION
          </p>
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="text-sm leading-7 text-content-secondary">{description}</p>
        </div>
        {children}
      </div>
    </main>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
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

export function Stat({ value, label, detail }: { value: string; label: string; detail: string }) {
  return (
    <div className="rounded-md border border-border-subtle bg-surface-elevated p-4">
      <div className="text-2xl font-bold">{value}</div>
      <div className="mt-1 text-sm font-semibold">{label}</div>
      <div className="mt-2 text-xs leading-6 text-content-secondary">{detail}</div>
    </div>
  );
}

export function Evidence({ children }: { children: ReactNode }) {
  return <p dir="ltr" className="text-xs leading-6 text-content-secondary">{children}</p>;
}
