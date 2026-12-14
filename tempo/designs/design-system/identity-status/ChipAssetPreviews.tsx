import { I18nextProvider } from "react-i18next";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { Chip, ChipRow } from "../../../../src/pages/RoomRedesign/components/chat";
import { ANALYSIS_CHIP_GROUPS, SUGGESTION_FILTERS } from "../../../../src/pages/RoomRedesign/data/uiCopy";

const previewI18n = createPublicI18n();
const suggestion = SUGGESTION_FILTERS.chips[0];
const selectedSuggestion = SUGGESTION_FILTERS.chips[2];

export function ChipPillAssetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <Chip chip={suggestion} />
    </I18nextProvider>
  );
}

export function ChipSelectedAssetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <Chip chip={selectedSuggestion} selected />
    </I18nextProvider>
  );
}

export function ChipCardAssetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <Chip chip={suggestion} variant="card" />
    </I18nextProvider>
  );
}

export function SuggestionRowAssetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <ChipRow group={SUGGESTION_FILTERS} layout="scroll" />
    </I18nextProvider>
  );
}

export function GridRowAssetPreview() {
  return (
    <I18nextProvider i18n={previewI18n}>
      <ChipRow group={ANALYSIS_CHIP_GROUPS[1]} selectedId="cozy" layout="grid" />
    </I18nextProvider>
  );
}
