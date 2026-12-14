import { BilingualSwitchAssetPreview, LanguageSwitcherAssetPreview } from "./AssetPreviews";
import { Gallery, Panel, Sample } from "./Chrome";

export function NavigationLanguage() {
  return (
    <Gallery
      title="تغییر زبان"
      description="پروژه چهار زبان fa، ar، en و tr را پیکربندی کرده است. LanguageSwitcher منوی انتخاب را نمایش می‌دهد؛ BilingualSwitch زبان مقابلِ وضعیت فعلی را به‌عنوان میانبر ارائه می‌کند. نمونه‌ها از provider عمومی مجزا برای جلوگیری از تغییر زبان سراسری ساخته شده‌اند."
    >
      <Panel>
        <h2 className="text-base font-semibold">LanguageSwitcher · display variants</h2>
        <div className="flex flex-wrap items-center gap-8">
          <Sample label="default"><LanguageSwitcherAssetPreview /></Sample>
          <Sample label="compact"><LanguageSwitcherAssetPreview variant="compact" /></Sample>
          <Sample label="full · همان خروجی default در پیاده‌سازی فعلی"><LanguageSwitcherAssetPreview variant="full" /></Sample>
        </div>
        <p className="text-sm leading-6 text-content-secondary">هر انتخاب زبان، i18next را به‌روز می‌کند و ویژگی زبان سند را به‌روز می‌کند; در این preview گزینه‌ای انتخاب نمی‌شود.</p>
      </Panel>
      <Panel>
        <h2 className="text-base font-semibold">BilingualSwitch · direction of change</h2>
        <div className="flex flex-wrap items-center gap-8">
          <Sample label="current locale · fa"><BilingualSwitchAssetPreview /></Sample>
          <Sample label="current locale · en"><BilingualSwitchAssetPreview english /></Sample>
        </div>
        <p className="text-sm leading-6 text-content-secondary">میانبر URL را با lang مقصد به‌روز می‌کند و سپس i18next را تغییر می‌دهد؛ فقط دکمهٔ render شده نشان داده می‌شود.</p>
      </Panel>
    </Gallery>
  );
}
