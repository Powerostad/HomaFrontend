import { createElement } from "react";
import { Calendar } from "../../../../src/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../../src/components/ui/select";
import { Page, Sample } from "./Chrome";

export default function BoardFormChoices() {
  return (
    <Page
      title="انتخاب و تاریخ"
      description="Select برای انتخاب یک گزینه از فهرست است. Calendar ماه را برای انتخاب تاریخ نمایش می‌دهد."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Sample label="Select · selected">
          <div className="grid gap-2">
            <label htmlFor="product-type">نوع محصولات</label>
            <Select defaultValue="furniture">
              {createElement(SelectTrigger, {}, createElement(SelectValue, { placeholder: "انتخاب نوع محصولات..." }))}
              {createElement(SelectContent, null,
                createElement(SelectItem, { value: "furniture" }, "مبلمان و راحتی"),
                createElement(SelectItem, { value: "lighting" }, "روشنایی و لوستر"),
                createElement(SelectItem, { value: "rug" }, "فرش و کفپوش"),
                createElement(SelectItem, { value: "decor" }, "اکسسوری و دکوراتیو"),
                createElement(SelectItem, { value: "other" }, "سایر موارد"),
              )}
            </Select>
          </div>
        </Sample>
        <Sample label="Calendar · default month">
          <Calendar />
        </Sample>
      </div>
    </Page>
  );
}
