import { Gallery, Sample } from "./Chrome";

const colors = [
  "surface-page",
  "surface-default",
  "surface-muted",
  "content-primary",
  "brand-primary",
  "interactive-primary",
] as const;

export function Foundations() {
  return (
    <Gallery title="مبانی بصری" description="رنگ‌های معنایی، تایپوگرافی فارسی، فاصله‌گذاری و شعاع گوشه‌ها از توکن‌های هما.">
      <div className="grid grid-cols-3 gap-4">
        {colors.map((name) => (
          <Sample key={name} label={name}>
            <span className="h-10 w-full rounded-md border border-border-subtle" style={{ backgroundColor: `var(--color-${name})` }} />
          </Sample>
        ))}
      </div>
      <p className="mt-5 text-2xl font-bold" style={{ fontFamily: "var(--font-family-primary)", fontSize: "var(--text-2xl)" }}>اتاقی برای زندگی</p>
    </Gallery>
  );
}
