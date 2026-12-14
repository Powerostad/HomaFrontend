import type { ReactNode } from "react";

export function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main dir="rtl" className="min-h-full bg-surface-page text-content-primary">
      <header className="border-b border-border-subtle px-10 py-4 text-sm font-medium">هما · سیستم طراحی</header>
      <section className="space-y-5 p-10">
        <h1 className="text-3xl font-bold">{title}</h1>
        {children}
      </section>
    </main>
  );
}

export function Sample({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-lg border border-border-subtle bg-surface-default p-5">
      <h2 className="text-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="max-w-3xl text-sm leading-7 text-content-secondary">{children}</p>;
}
