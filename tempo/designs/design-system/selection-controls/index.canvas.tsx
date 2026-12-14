import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { defineAsset } from "tempo-sdk/assets";
import { Checkbox } from "../../../../src/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "../../../../src/components/ui/radio-group";
import { Slider } from "../../../../src/components/ui/slider";
import { Switch } from "../../../../src/components/ui/switch";
import { Toggle } from "../../../../src/components/ui/toggle";
import BoardSelectionControlIntro from "./BoardSelectionControlIntro";
import BoardSelectionControlToggles from "./BoardSelectionControlToggles";
import BoardSelectionControlSlider from "./BoardSelectionControlSlider";
import BoardSelectionControlToggleVariants from "./BoardSelectionControlToggleVariants";
import BoardSelectionControlDebt from "./BoardSelectionControlDebt";

export default function SelectionControlsCanvas() {
  return (
    <Canvas name="Selection Controls">
      <Storyboard id="BoardSelectionControlIntro" name="Selection controls — Intro" component={BoardSelectionControlIntro} layout={{ x: 0, y: 0, width: 900, height: 700 }} />
      <Storyboard id="BoardSelectionControlToggles" name="Selection controls — Checkbox, radio and switch" component={BoardSelectionControlToggles} layout={{ x: 950, y: 0, width: 1000, height: 850 }} />
      <Storyboard id="BoardSelectionControlSlider" name="Selection controls — Slider" component={BoardSelectionControlSlider} layout={{ x: 2000, y: 0, width: 900, height: 650 }} />
      <Storyboard id="BoardSelectionControlToggleVariants" name="Selection controls — Toggle variants and sizes" component={BoardSelectionControlToggleVariants} layout={{ x: 2950, y: 0, width: 900, height: 650 }} />
      <Storyboard id="BoardSelectionControlDebt" name="Selection controls — Design system debt" component={BoardSelectionControlDebt} layout={{ x: 3900, y: 0, width: 1250, height: 850 }} />
    </Canvas>
  );
}

defineAsset(Checkbox, {
  libraries: ["Design System"],
  usageInstructions: "Independent boolean choice such as accepting a term or selecting multiple items; use RadioGroup for one choice from a set and Switch for an immediate on/off setting.",
  variants: {
    Selected: { props: { defaultChecked: true, "aria-label": "پذیرش شرایط" } },
    Unselected: { props: { "aria-label": "پذیرش شرایط" } },
    Disabled: { props: { disabled: true, "aria-label": "انتخاب غیرفعال" } },
  },
});

defineAsset(RadioGroup, {
  libraries: ["Design System"],
  usageInstructions: "One selected option from a labeled set; use Checkbox for independent choices and Switch for a binary setting.",
  variants: {
    "Two options": {
      render: () => (
        <RadioGroup defaultValue="linen" aria-label="جنس پارچه">
          <label><RadioGroupItem value="linen" aria-label="کتان" /> کتان</label>
          <label><RadioGroupItem value="wool" aria-label="پشم" /> پشم</label>
        </RadioGroup>
      ),
    },
  },
});

defineAsset(Switch, {
  libraries: ["Design System"],
  usageInstructions: "An immediate binary setting with a persistent label; use Checkbox when a choice is part of a form submission.",
  variants: {
    Off: { props: { "aria-label": "دریافت اعلان‌ها" } },
    On: { props: { defaultChecked: true, "aria-label": "دریافت اعلان‌ها" } },
    Disabled: { props: { disabled: true, "aria-label": "اعلان‌ها غیرفعال" } },
  },
});

defineAsset(Toggle, {
  libraries: ["Design System"],
  usageInstructions: "A button that toggles a pressed state, for a toolbar option or saved state; use Checkbox for form selections and Switch for a setting control.",
  variants: {
    "Default selected": { props: { defaultPressed: true, children: "ذخیره‌شده", "aria-label": "ذخیره‌شده" } },
    "Outline small": { props: { variant: "outline", size: "sm", children: "گزینه", "aria-label": "گزینه" } },
    "Large selected": { props: { size: "lg", defaultPressed: true, children: "نمایش", "aria-label": "نمایش" } },
  },
});

defineAsset(Slider, {
  libraries: ["Design System"],
  usageInstructions: "Select a numeric value or range from a bounded scale; give the control an accessible name and label its units at the call site.",
  variants: {
    Default: { props: { "aria-label": "محدودهٔ انتخاب" } },
    Disabled: { props: { disabled: true, "aria-label": "محدودهٔ انتخاب غیرفعال" } },
  },
});
