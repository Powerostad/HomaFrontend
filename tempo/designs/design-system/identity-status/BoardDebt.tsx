import { Badge } from "../../../../src/components/ui/badge";
import { RD } from "../../../../src/pages/RoomRedesign/theme";
import { Page, Section } from "./Chrome";

function PriorityBadgeDisplay({ label, backgroundColor, color }: { label: string; backgroundColor: string; color: string }) {
  return (
    <span className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold leading-none" style={{ backgroundColor, color }}>
      {label}
    </span>
  );
}

export function BoardDebt() {
  return (
    <Page title="Design System Debt">
      <p className="max-w-3xl text-sm leading-7 text-content-secondary">
        صفحه‌های دیگر وضعیت هدف را نشان می‌دهند. این صفحه تغییرهای لازم را با شواهد و پیشنهاد ثبت می‌کند. در این مرحله کد محصول تغییر داده نشده است.
      </p>
      <Section title="وضعیت اولویت هنوز از primitive مشترک استفاده نمی‌کند">
        <p className="text-sm leading-7 text-content-secondary">
          در <code dir="ltr">src/pages/RoomRedesign/components/categories.tsx:71</code>،
          {' '}<code>PriorityBadge</code> با استایل درون‌خطی ساخته شده است. primitive مشترک در
          {' '}<code dir="ltr">src/components/ui/badge.tsx:28</code> چهار حالت تعریف‌شده دارد.
          {' '}برای Avatar نیز تعریف مشترک در <code dir="ltr">src/components/ui/avatar.tsx:8</code> وجود دارد،
          اما مصرف مستقیمی از این دو export مشترک در <code dir="ltr">src/</code> پیدا نشد.
        </p>
        <p className="text-sm leading-7 text-content-secondary">
          Fix · بررسی کنید که variantهای موجود معنای چهار اولویت Studio را پوشش می‌دهند. اگر پوشش می‌دهند، آن‌ها را با Badge مشترک یکدست کنید و مرزهای کاربرد Avatar مشترک را مشخص کنید.
        </p>
        <div className="flex flex-wrap items-start gap-5 pt-2">
          <div className="space-y-3 rounded-lg border border-red-300 bg-surface-default p-5">
            <span className="block text-xs font-medium text-content-secondary">وضعیت فعلی · بازسازی‌شده برای نمایش</span>
            <div className="flex flex-wrap gap-2">
              <PriorityBadgeDisplay label="ضروری" backgroundColor={RD.dangerBg} color={RD.danger} />
              <PriorityBadgeDisplay label="پیشنهادی" backgroundColor={RD.accentGreenBg} color={RD.accentGreen} />
              <PriorityBadgeDisplay label="اختیاری" backgroundColor={RD.greenTintBg} color={RD.inkSoft} />
              <PriorityBadgeDisplay label="مرحله بعد" backgroundColor={RD.warningBg} color={RD.warning} />
            </div>
          </div>
          <div className="space-y-3 rounded-lg border border-emerald-300 bg-surface-default p-5">
            <span className="block text-xs font-medium text-content-secondary">primitive مشترک · بررسی نگاشت پیش از تغییر</span>
            <div className="flex flex-wrap gap-2">
              <Badge variant="destructive">ضروری</Badge>
              <Badge variant="default">پیشنهادی</Badge>
              <Badge variant="secondary">اختیاری</Badge>
              <Badge variant="outline">مرحله بعد</Badge>
            </div>
          </div>
        </div>
        <p className="text-xs leading-6 text-content-secondary">
          نمونهٔ بازسازی‌شده در این صفحه فقط برای نمایش است. رنگ‌ها و فاصله‌ها از <code dir="ltr">categories.tsx:71</code> و مقادیر <code>PRIORITY_META</code> گرفته شده‌اند. نگاشت پیشنهادی باید با رفتار محصول بازبینی شود.
        </p>
      </Section>
    </Page>
  );
}
