# Homa Frontend — published server reference

**Start here: [historical production build and runtime map](docs/production/README.md).**

Development is integrated on `dev`. The production reference documents the published `myhoma.ir` checkpoint verified on 2026-11-10. The recovered source rebuilds all **140 deployed artifact files byte for byte**.

- [Build provenance and service image](docs/production/source-manifest.json)
- [Historical branches and unpublished work](docs/history/README.md)
- [Active Django backend](https://github.com/Powerostad/HomaBackend)

Room-design prompts and product search execute in the backend. Catalogue records, credentials and customer photos are not part of this repository. Open development PRs and content publication are tracked separately; an open PR is not proof of a code deployment.

## راهنمای فارسی نسخهٔ مرجع

### Homa Frontend — راهنمای انتخاب نسخه

برای بررسی یا تغییر **نسخهٔ منتشرشدهٔ myhoma.ir** از اینجا شروع کنید:

**[سورس تأییدشدهٔ فرانت سرور](https://github.com/Powerostad/HomaFrontend/tree/codex/production-server-20261110)**

- [ساختار کد، Build و Runtime](https://github.com/Powerostad/HomaFrontend/blob/codex/production-server-20261110/docs/production/README.md)
- [شناسهٔ ایمیج و شواهد تطبیق ۱۴۰ فایل انتشار](https://github.com/Powerostad/HomaFrontend/blob/codex/production-server-20261110/docs/production/source-manifest.json)
- [شاخه‌های تاریخی و تگ‌های بایگانی](https://github.com/Powerostad/HomaFrontend/blob/codex/production-server-20261110/docs/history/branch-registry.json)
- [کارهای منتشرنشده و محتوای بلاگ](https://github.com/Powerostad/HomaFrontend/blob/codex/production-server-20261110/docs/history/pull-requests.md)
- [بک‌اند فعال](https://github.com/Powerostad/HomaBackend/tree/codex/production-server-20261110)

`dev` شاخهٔ ادغام قدیمی است؛ صرف حضور فایل یا PR در آن به معنی انتشار روی سرور نیست. این شاخه بی‌صدا با سورس سرور جایگزین نشده است. نسخهٔ قبلی در تگ `archive/2026-11-10/dev` محفوظ است.

مرجع مستقل فقط از نسخهٔ منتشرشده تهیه شده؛ تغییرات آزمایشی لوکال در آن وارد نشده‌اند. دیتابیس محصولات، عکس کاربران و کلیدها بخشی از سورس Git نیستند. وضعیت تست‌ها و محدودیت‌ها در راهنمای مرجع ثبت شده است.
