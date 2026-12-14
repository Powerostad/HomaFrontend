import type { CSSProperties } from "react";
import { FixtureNote, Page, Sample, Surface } from "./Chrome";
import { CompletionChecklistAssetPreview, ConsultationAssetPreview, InvoiceSummaryAssetPreview, PrintReportDocumentAssetPreview, StudioPrintReportAssetPreview } from "./ReportPreviews";

export function StudioResultsReports({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <Page title="پیگیری و گزارش" description="گزارش چاپی و فهرست پیگیری از دادهٔ محلی نتیجه ساخته شده‌اند؛ اکشن‌های خارجی فقط با انتخاب کاربر اجرا می‌شوند."
      className={className} style={style}
      note={<FixtureNote>قیمت‌ها و انتخاب محصول نمونه‌اند. خلاصهٔ Studio در این صفحه جایگزین سبد خرید مشترک پروژه نیست.</FixtureNote>}>
      <div className="grid gap-6 xl:grid-cols-2">
        <Surface title="برگهٔ قابل چاپ">
          <Sample label="PrintReportDocument · rendered report content, no print call">
            <PrintReportDocumentAssetPreview />
          </Sample>
          <Sample label="StudioPrintReport · print action remains explicit">
            <StudioPrintReportAssetPreview />
          </Sample>
        </Surface>
        <Surface title="جمع و تکمیل طرح">
          <Sample label="InvoiceSummary · local Studio selection fixture">
            <InvoiceSummaryAssetPreview />
          </Sample>
          <Sample label="CompletionChecklist · isolated session key">
            <CompletionChecklistAssetPreview />
          </Sample>
        </Surface>
      </div>
      <Surface title="درخواست مشاوره">
        <Sample label="UnifiedConsultationCTA · local selected service">
          <ConsultationAssetPreview />
        </Sample>
        <FixtureNote>چک‌لیست در این preview از کلید session جداگانهٔ <code>tempo-studio-results-preview</code> استفاده می‌کند و لینک جست‌وجو ندارد.</FixtureNote>
      </Surface>
    </Page>
  );
}
