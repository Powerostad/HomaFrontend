import type { CSSProperties, ReactNode } from "react";

export function Page({
  title,
  description,
  children,
  className = "w-[1040px]",
  style,
}: {
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <main lang="fa" dir="rtl" className={`min-h-full bg-surface-page text-content-primary ${className}`} style={style}>
      <header className="border-b border-border-subtle px-8 py-4 text-sm font-medium">هما · رابط عمومی و تحریریه</header>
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

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 rounded-xl border border-border-subtle bg-surface-default p-5">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function Source({ children }: { children: ReactNode }) {
  return <code dir="ltr" className="break-all text-xs text-content-secondary">{children}</code>;
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border border-border-subtle bg-surface-default p-4 text-sm leading-7 text-content-secondary">{children}</p>;
}
