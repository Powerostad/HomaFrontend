import { useState } from "react";
import { I18nextProvider } from "react-i18next";
import { GoalChips } from "../../../../src/pages/RoomRedesign/intake/GoalChips";
import type { Goal } from "../../../../src/pages/RoomRedesign/intake/intakeTypes";
import { createPublicI18n } from "../../../../src/seo/i18n";
import { Gallery } from "./Chrome";

const previewI18n = createPublicI18n();

export function StudioIntake() {
  const [selected, setSelected] = useState(() => new Set<Goal>(["low_budget"]));

  function toggle(goal: Goal) {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(goal)) next.delete(goal);
      else next.add(goal);
      return next;
    });
  }

  return (
    <Gallery title="ورود به استودیو و گفتگو" description="کاربر پیش از تحلیل می‌تواند اهداف طراحی را انتخاب کند.">
      <I18nextProvider i18n={previewI18n}>
        <GoalChips selected={selected} onToggle={toggle} />
      </I18nextProvider>
    </Gallery>
  );
}
