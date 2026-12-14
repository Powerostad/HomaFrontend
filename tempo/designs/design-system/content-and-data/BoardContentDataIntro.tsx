import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../../../src/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../src/components/ui/table";
import { Page, Sample, Surface } from "./Chrome";

export function ContentDataIntro() {
  return (
    <Page
      title="محتوا و داده"
      description="قاب‌های محتوا، دادهٔ جدولی، افشاگری، نمودارها و الگوهای رسانه‌ای از اجزای واقعی پروژه ساخته شده‌اند. این صفحه محورهای ترکیب و چیدمان را نشان می‌دهد؛ متن و ردیف‌های نمونه فقط برای خواندن ساختار هستند."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border-subtle bg-surface-default p-4"><strong className="block text-2xl">۱۵</strong><span className="text-xs text-content-secondary">ریشهٔ کتابخانه در این خانواده</span></div>
        <div className="rounded-lg border border-border-subtle bg-surface-default p-4"><strong className="block text-2xl">۴</strong><span className="text-xs text-content-secondary">محور نمایشی</span></div>
        <div className="rounded-lg border border-border-subtle bg-surface-default p-4"><strong className="block text-2xl">۲</strong><span className="text-xs text-content-secondary">کامپوزیت دادهٔ قابل مشاهده</span></div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(280px,0.8fr)_minmax(420px,1.2fr)]">
        <Surface title="قاب محتوا">
          <Sample label="Card · header / content / footer">
            <Card className="w-full max-w-sm">
              <CardHeader>
                <CardTitle>انتخاب فرش</CardTitle>
                <CardAction><span className="text-xs text-content-secondary">پیشنهاد</span></CardAction>
                <CardDescription>یک توضیح کوتاه، پیش از جزئیات اصلی.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-content-secondary">ساختار Card فاصله و مرز را فراهم می‌کند؛ محتوای داخلی همچنان با اجزای صفحه ساخته می‌شود.</p>
              </CardContent>
              <CardFooter className="justify-between border-t border-border-subtle text-sm">
                <span>۳ گزینه</span>
                <span className="font-medium">مشاهدهٔ جزئیات</span>
              </CardFooter>
            </Card>
          </Sample>
        </Surface>

        <Surface title="دادهٔ ردیفی">
          <Sample label="Table · caption / header / body">
            <div className="w-full overflow-hidden rounded-md border border-border-subtle">
              <Table>
                <TableCaption>سه گزینهٔ نمونه برای مقایسه.</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>گزینه</TableHead>
                    <TableHead>اتاق</TableHead>
                    <TableHead className="text-end">مساحت</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">کاج روشن</TableCell>
                    <TableCell>پذیرایی</TableCell>
                    <TableCell className="text-end">۲۴ متر</TableCell>
                  </TableRow>
                  <TableRow data-state="selected">
                    <TableCell className="font-medium">خاکی نرم</TableCell>
                    <TableCell>اتاق خواب</TableCell>
                    <TableCell className="text-end">۱۸ متر</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">آبی دودی</TableCell>
                    <TableCell>کار</TableCell>
                    <TableCell className="text-end">۱۲ متر</TableCell>
                  </TableRow>
                </TableBody>
                <TableFooter>
                  <TableRow><TableCell colSpan={2}>سه گزینه</TableCell><TableCell className="text-end">۵۴ متر</TableCell></TableRow>
                </TableFooter>
              </Table>
            </div>
          </Sample>
        </Surface>
      </div>
    </Page>
  );
}

export default ContentDataIntro;
