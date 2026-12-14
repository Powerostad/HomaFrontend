import type { ReactNode } from "react";

export function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main lang="fa" dir="rtl" className="min-h-full bg-surface-page text-content-primary">
      <header className="border-b border-border-subtle px-10 py-4 text-sm font-medium">هما · سیستم طراحی</header>
      <div className="space-y-8 p-10">
        <div>
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-content-secondary">
            قطعات واقعی شناسایی و وضعیت از رابط هما، با حالت‌های تعریف‌شده در کد.
          </p>
        </div>
        {children}
      </div>
    </main>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-lg border border-border-subtle bg-surface-default p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function Samples({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-4">{children}</div>;
}
