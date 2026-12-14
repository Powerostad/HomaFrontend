import { Page, Samples, Section } from "./Chrome";
import {
  ChipCardAssetPreview,
  ChipPillAssetPreview,
  ChipSelectedAssetPreview,
  GridRowAssetPreview,
  SuggestionRowAssetPreview,
} from "./ChipAssetPreviews";

export function BoardChips() {
  return (
    <Page title="گزینه‌های انتخابی">
      <Section title="Chip · pill و card">
        <Samples>
          <ChipPillAssetPreview />
          <ChipSelectedAssetPreview />
          <ChipCardAssetPreview />
        </Samples>
      </Section>
      <Section title="ChipRow · جریان پیشنهادها">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-md border border-border-subtle p-4">
            <SuggestionRowAssetPreview />
          </div>
          <div className="rounded-md border border-border-subtle p-4">
            <GridRowAssetPreview />
          </div>
        </div>
      </Section>
    </Page>
  );
}
