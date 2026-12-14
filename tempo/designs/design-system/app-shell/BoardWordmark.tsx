import { Logo } from "../../../../src/components/Logo";

export function WordmarkVariants() {
  return (
    <main lang="fa" dir="rtl" className="space-y-6 bg-surface-page p-8 text-content-primary">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">کامپوننت Logo</h1>
        <p className="text-sm leading-7 text-content-secondary">این wordmark در HomaLoader استفاده می‌شود. هدرهای سایت متن HOMA را با markup اختصاصی همان هدر می‌سازند.</p>
      </header>
      <section className="grid gap-4">
        <div className="flex min-h-32 items-center justify-center rounded-xl border border-border-subtle bg-white"><Logo color="black" /></div>
        <div className="flex min-h-32 items-center justify-center rounded-xl bg-surface-inverse"><Logo color="white" /></div>
        <div className="flex min-h-32 items-center justify-center rounded-xl border border-border-subtle bg-white"><Logo color="primary" size="large" /></div>
      </section>
    </main>
  );
}
