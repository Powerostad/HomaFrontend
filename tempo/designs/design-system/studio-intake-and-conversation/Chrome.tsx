import type { ReactNode } from "react";

export function Page({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <main lang="fa" dir="rtl" className="min-h-full bg-surface-page text-content-primary">
      <header className="border-b border-border-subtle px-8 py-4 text-sm font-medium">هما · استودیو</header>
      <div className="space-y-7 p-8">
        <div>
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-content-secondary">{description}</p>
        </div>
        {children}
      </div>
    </main>
  );
}

export function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-lg border border-border-subtle bg-surface-default p-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        {note && <p className="text-xs leading-6 text-content-secondary">{note}</p>}
      </div>
      {children}
    </section>
  );
}

export function Sample({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-3">
      <p dir="ltr" className="text-xs text-content-secondary">{label}</p>
      {children}
    </div>
  );
}

export function ScopeNote({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="border-s-2 border-editorial-accent bg-editorial-stone px-4 py-3 text-sm leading-7 text-content-primary">
      <strong className="block font-semibold">{title}</strong>
      <div className="mt-1 text-content-secondary">{children}</div>
    </aside>
  );
}
