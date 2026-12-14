import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { defineAsset } from "tempo-sdk/assets";
import { Button } from "../../../../src/components/ui/button";
import { SimpleButton } from "../../../../src/components/SimpleButton";
import { ActionsIntro } from "./BoardIntro";
import { ActionsVariants } from "./BoardVariants";
import { ActionsSizes } from "./BoardSizes";
import { ActionsDebt } from "./BoardDebt";

export default function ActionsCanvas() {
  return (
    <Canvas name="Actions">
      <Storyboard id="ActionsIntro" name="Actions — Intro" component={ActionsIntro} layout={{ x: 0, y: 0, width: 900, height: 760 }} />
      <Storyboard id="ActionsVariants" name="Actions — Variants & States" component={ActionsVariants} layout={{ x: 950, y: 0, width: 900, height: 900 }} />
      <Storyboard id="ActionsSizes" name="Actions — Sizes" component={ActionsSizes} layout={{ x: 1900, y: 0, width: 900, height: 740 }} />
      <Storyboard id="ActionsDebt" name="Design System Debt" component={ActionsDebt} layout={{ x: 2850, y: 0, width: 1050, height: 940 }} />
    </Canvas>
  );
}

defineAsset(Button, {
  libraries: ["Design System"],
  usageInstructions: "Shared action button for in-app actions, submits and CTAs. Use a link for navigation.",
  variants: {
    Default: { props: { children: "ادامه" } },
    Outline: { props: { variant: "outline", children: "انصراف" } },
    Destructive: { props: { variant: "destructive", children: "حذف" } },
    Secondary: { props: { variant: "secondary", children: "جزئیات" } },
    Ghost: { props: { variant: "ghost", children: "بستن" } },
    Link: { props: { variant: "link", children: "راهنما" } },
    Small: { props: { size: "sm", children: "ذخیره" } },
    Large: { props: { size: "lg", children: "شروع طراحی" } },
    Icon: { props: { size: "icon", children: "×", "aria-label": "بستن" } },
    Disabled: { props: { disabled: true, children: "غیرفعال" } },
  },
});

defineAsset(SimpleButton, {
  libraries: ["Design System"],
  usageInstructions: "Legacy action button used by the hidden brand color showcase. Prefer Button for shared product UI.",
  variants: {
    Default: { props: { children: "ادامه" } },
    Outline: { props: { variant: "outline", children: "انصراف" } },
    Destructive: { props: { variant: "destructive", children: "حذف" } },
    Secondary: { props: { variant: "secondary", children: "جزئیات" } },
    Ghost: { props: { variant: "ghost", children: "بستن" } },
    Link: { props: { variant: "link", children: "راهنما" } },
    Small: { props: { size: "sm", children: "ذخیره" } },
    Large: { props: { size: "lg", children: "شروع طراحی" } },
    Icon: { props: { size: "icon", children: "×", "aria-label": "بستن" } },
    Disabled: { props: { disabled: true, children: "غیرفعال" } },
  },
});
