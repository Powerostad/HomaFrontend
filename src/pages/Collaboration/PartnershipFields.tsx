/** The canvas for this component is at tempo/designs/design-system/text-fields-and-forms/index.canvas.tsx. If you adjust this component in any way, ensure the canvas and its asset declaration stay consistent. */

import { Field } from '@/components/ui/field';
import { useSiteTranslation } from '@/i18n/siteCopy';

const labelClass = 'block pe-2 text-[11px] font-bold text-content-primary uppercase tracking-[0.1em]';
const controlClass = 'w-full rounded-md border border-subtle bg-surface-default px-6 py-4 text-base font-medium text-content-primary placeholder:text-content-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interactive-primary';

export function partnershipPayload(form: HTMLFormElement) {
  const data = new FormData(form);
  const value = (name: string) => String(data.get(name) ?? '');
  return {
    name: value('name'),
    shop_name: value('shopName'),
    phone: value('phone'),
    instagram_id: value('instagramId'),
    website: value('website'),
    product_type: value('productType'),
    description: value('description'),
  };
}

export function PartnershipFields() {
  const { siteText } = useSiteTranslation();
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Field label={siteText('نام و نام خانوادگی')} labelClassName={labelClass}>
          {(field) => <input {...field} required name="name" autoComplete="name" placeholder={siteText('مثلاً علی علوی')} className={controlClass} />}
        </Field>
        <Field label={siteText('نام فروشگاه / برند')} labelClassName={labelClass}>
          {(field) => <input {...field} required name="shopName" autoComplete="organization" placeholder={siteText('مثلاً مبلمان آریا')} className={controlClass} />}
        </Field>
        <Field label={siteText('شماره تماس')} labelClassName={labelClass}>
          {(field) => <input {...field} required type="tel" name="phone" dir="ltr" autoComplete="tel" placeholder="۰۹۱۲۰۰۰۰۰۰۰" className={controlClass} />}
        </Field>
        <Field label={siteText('آیدی اینستاگرام (اختیاری)')} labelClassName={labelClass}>
          {(field) => <input {...field} name="instagramId" dir="ltr" placeholder="@homa_platform" className={controlClass} />}
        </Field>
      </div>
      <Field label={siteText('آدرس وب‌سایت (اختیاری)')} labelClassName={labelClass}>
        {(field) => <input {...field} type="url" name="website" dir="ltr" autoComplete="url" placeholder="www.yourbrand.com" className={controlClass} />}
      </Field>
      <Field label={siteText('نوع محصولات')} labelClassName={labelClass}>
        {(field) => (
          <select {...field} required name="productType" defaultValue="" className={controlClass}>
            <option value="" disabled>{siteText('انتخاب نوع محصولات...')}</option>
            <option value="furniture">{siteText('مبلمان و راحتی')}</option>
            <option value="lighting">{siteText('روشنایی و لوستر')}</option>
            <option value="rug">{siteText('فرش و کفپوش')}</option>
            <option value="decor">{siteText('اکسسوری و دکوراتیو')}</option>
            <option value="other">{siteText('سایر موارد')}</option>
          </select>
        )}
      </Field>
      <Field label={siteText('توضیحات تکمیلی')} labelClassName={labelClass}>
        {(field) => <textarea {...field} name="description" rows={3} placeholder={siteText('درباره برند یا کاتالوگ محصولات خود توضیح دهید...')} className={controlClass} />}
      </Field>
    </div>
  );
}
