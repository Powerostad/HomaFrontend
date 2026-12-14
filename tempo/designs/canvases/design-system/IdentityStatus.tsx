import { I18nextProvider } from "react-i18next";
import { Avatar, AvatarFallback } from "../../../../src/components/ui/avatar";
import { Badge } from "../../../../src/components/ui/badge";
import { Chip, HeaderBadge, HomaAvatar } from "../../../../src/pages/RoomRedesign/components/chat";
import { SUGGESTION_FILTERS } from "../../../../src/pages/RoomRedesign/data/uiCopy";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { Gallery, Sample } from "./Chrome";

const previewI18n = createPublicI18n();

export function IdentityStatus() {
  return (
    <Gallery title="هویت و وضعیت" description="نشان‌ها اطلاعات کوتاه را کنار محتوا نمایش می‌دهند و آواتار نمایندهٔ حساب کاربری است.">
      <div className="flex flex-wrap items-start gap-5">
        <Sample label="Badge · default"><Badge>جدید</Badge></Sample>
        <Sample label="Badge · secondary"><Badge variant="secondary">پیش‌نویس</Badge></Sample>
        <Sample label="Badge · outline"><Badge variant="outline">آماده</Badge></Sample>
        <Sample label="Badge · destructive"><Badge variant="destructive">ناموجود</Badge></Sample>
      </div>
      <div className="mt-5 flex flex-wrap items-start gap-5">
        <Sample label="Avatar · fallback"><Avatar aria-label="کاربر هما"><AvatarFallback>ه</AvatarFallback></Avatar></Sample>
        <Sample label="HomaAvatar"><HomaAvatar /></Sample>
        <Sample label="HeaderBadge"><HeaderBadge /></Sample>
        <Sample label="Chip · selected">
          <I18nextProvider i18n={previewI18n}><Chip chip={SUGGESTION_FILTERS.chips[2]} selected /></I18nextProvider>
        </Sample>
      </div>
    </Gallery>
  );
}
