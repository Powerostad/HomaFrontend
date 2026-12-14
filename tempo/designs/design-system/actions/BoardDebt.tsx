import type { ReactNode } from "react";
import { Button } from "../../../../src/components/ui/button";
import { SimpleButton } from "../../../../src/components/SimpleButton";
import { Gallery } from "./Chrome";

function Tile({ tone, label, children }: { tone: "remove" | "target"; label: string; children: ReactNode }) {
  const border = tone === "target" ? "border-emerald-500/60" : "border-red-500/60";
  return (
    <div className={`min-w-[220px] space-y-3 rounded-xl border ${border} bg-surface-default p-5`}>
      <p className="text-xs text-content-secondary">{label}</p>
      {children}
    </div>
  );
}

export function ActionsDebt() {
  return (
    <Gallery
      eyebrow="هما · بدهی‌های سیستم طراحی"
      title="بدهی سیستم طراحی"
      description="داشبوردهای دیگر وضعیت هدف را نشان می‌دهند. اینجا شواهد و تغییر پیشنهادی ثبت شده‌اند. در این مرحله کد محصول تغییر نمی‌کند."
    >
      <section className="space-y-5 border-t border-border-subtle pt-6">
        <h2 className="text-xl font-semibold">دو پیاده‌سازی دکمه، با دو قرارداد رنگ</h2>
        <p className="max-w-3xl text-sm leading-7 text-content-secondary">
          Button و SimpleButton مقادیر variant و size مشابهی دارند. SimpleButton برای رنگ‌های primary و destructive از متغیرهای CSS استفاده می‌کند که پوستهٔ فعلی با پیشوند color تعریف می‌کند؛ نمونهٔ واقعی آن در همین canvas بدون پس‌زمینه نمایش داده می‌شود.
        </p>
        <ul className="space-y-2 text-sm leading-6 text-content-secondary">
          <li><code dir="ltr">src/components/ui/button.tsx:12-28</code> — variant و size های Button</li>
          <li><code dir="ltr">src/components/SimpleButton.tsx:24-40</code> — همان محورها و ارجاع به <code dir="ltr">var(--primary)</code> و <code dir="ltr">var(--ring)</code></li>
          <li><code dir="ltr">src/components/BrandColors.tsx:9</code> — تنها import استفاده‌کنندهٔ SimpleButton</li>
          <li><code dir="ltr">src/styles/globals.css:96-115</code> — پوسته متغیرهایی مانند <code dir="ltr">--color-primary</code> و <code dir="ltr">--color-destructive</code> را تعریف می‌کند</li>
        </ul>
        <p className="text-sm leading-7 text-content-primary">
          <strong>پیشنهاد ·</strong> نمونهٔ رنگ برند را به Button منتقل کنید و پس از حذف این مصرف، SimpleButton را کنار بگذارید. این کار یک قرارداد رنگ و یک منبع variant نگه می‌دارد.
        </p>
        <div className="flex flex-wrap gap-4">
          <Tile tone="remove" label="SimpleButton · اجرای فعلی">
            <SimpleButton type="button">ادامه</SimpleButton>
          </Tile>
          <Tile tone="target" label="Button · هدف پیشنهادی">
            <Button type="button">ادامه</Button>
          </Tile>
        </div>
      </section>
      <p className="rounded-lg border border-border-subtle bg-surface-default p-5 text-sm leading-7 text-content-secondary">
        هنگام اصلاح هر نمونهٔ موجود، آن را به Button وصل کنید و declaration و راهنمای asset را همراه تغییر به‌روز نگه دارید.
      </p>
    </Gallery>
  );
}
