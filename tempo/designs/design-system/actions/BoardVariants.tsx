import { Button } from "../../../../src/components/ui/button";
import { SimpleButton } from "../../../../src/components/SimpleButton";
import { Gallery, Panel, Sample } from "./Chrome";

export function ActionsVariants() {
  return (
    <Gallery
      title="حالت‌های دکمه"
      description="هر دو کامپوننت شش مقدار variant را می‌پذیرند. نمونه‌های Button از کد واقعی محصول برداشته شده‌اند؛ نمونهٔ SimpleButton در راهنمای رنگ برند مصرف می‌شود."
    >
      <Panel>
        <Sample label="Button · default">
          <Button type="button">ادامه</Button>
          <Button type="button" variant="destructive">حذف</Button>
          <Button type="button" variant="outline">بازگشت</Button>
          <Button type="button" variant="secondary">گزینهٔ دیگر</Button>
          <Button type="button" variant="ghost">بستن</Button>
          <Button type="button" variant="link">دیدن راهنما</Button>
        </Sample>
        <Sample label="SimpleButton · default">
          <SimpleButton type="button">ادامه</SimpleButton>
          <SimpleButton type="button" variant="destructive">حذف</SimpleButton>
          <SimpleButton type="button" variant="outline">بازگشت</SimpleButton>
          <SimpleButton type="button" variant="secondary">گزینهٔ دیگر</SimpleButton>
          <SimpleButton type="button" variant="ghost">بستن</SimpleButton>
          <SimpleButton type="button" variant="link">دیدن راهنما</SimpleButton>
        </Sample>
        <Sample label="Button · disabled">
          <Button type="button" disabled>ادامه</Button>
          <Button type="button" variant="outline" disabled>بازگشت</Button>
        </Sample>
        <Sample label="SimpleButton · disabled">
          <SimpleButton type="button" disabled>ادامه</SimpleButton>
          <SimpleButton type="button" variant="outline" disabled>بازگشت</SimpleButton>
        </Sample>
      </Panel>
    </Gallery>
  );
}
