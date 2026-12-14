import { Button } from "../../../../src/components/ui/button";
import { SimpleButton } from "../../../../src/components/SimpleButton";
import { Gallery, Panel, Sample } from "./Chrome";

export function ActionsSizes() {
  return (
    <Gallery
      title="اندازه‌ها"
      description="چهار اندازهٔ تعریف‌شده در هر دو کامپوننت. اندازهٔ icon مربعی است و برای دکمهٔ نمادین به برچسب دسترس‌پذیر نیاز دارد."
    >
      <Panel>
        <Sample label="Button · default">
          <Button type="button" size="sm">کوچک</Button>
          <Button type="button" size="default">پیش‌فرض</Button>
          <Button type="button" size="lg">بزرگ</Button>
          <Button type="button" size="icon" aria-label="بستن">×</Button>
        </Sample>
        <Sample label="SimpleButton · default">
          <SimpleButton type="button" size="sm">کوچک</SimpleButton>
          <SimpleButton type="button" size="default">پیش‌فرض</SimpleButton>
          <SimpleButton type="button" size="lg">بزرگ</SimpleButton>
          <SimpleButton type="button" size="icon" aria-label="بستن">×</SimpleButton>
        </Sample>
      </Panel>
    </Gallery>
  );
}
