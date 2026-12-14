import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../../../src/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "../../../../src/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../../../src/components/ui/table";
import { Gallery, Sample } from "./Chrome";

export function ContentData() {
  return (
    <Gallery title="محتوا و داده" description="کارت برای گروه‌بندی محتوا، جدول برای مقایسه و آکاردئون برای جزئیات اختیاری.">
      <div className="grid grid-cols-2 gap-5">
        <Sample label="Card / Accordion">
          <Card className="w-full">
            <CardHeader><CardTitle>جزئیات طراحی</CardTitle></CardHeader>
            <CardContent>
              <Accordion type="single" collapsible>
                <AccordionItem value="materials">
                  <AccordionTrigger>جنس و رنگ</AccordionTrigger>
                  <AccordionContent>چوب و پارچهٔ روشن</AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </Sample>
        <Sample label="Table">
          <Table aria-label="فهرست اقلام پیشنهادی">
            <TableHeader><TableRow><TableHead>محصول</TableHead><TableHead>تعداد</TableHead></TableRow></TableHeader>
            <TableBody><TableRow><TableCell>مبل</TableCell><TableCell>۱</TableCell></TableRow></TableBody>
          </Table>
        </Sample>
      </div>
    </Gallery>
  );
}
