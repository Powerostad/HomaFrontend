import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { defineAsset } from "tempo-sdk/assets";
import { Dialog } from "../../../../src/components/ui/dialog";
import { Sheet } from "../../../../src/components/ui/sheet";
import { Drawer } from "../../../../src/components/ui/drawer";
import { Popover } from "../../../../src/components/ui/popover";
import { Tooltip } from "../../../../src/components/ui/tooltip";
import { DropdownMenu } from "../../../../src/components/ui/dropdown-menu";
import { OverlayDismissButton } from "../../../../src/components/ui/overlay";
import { ImageComparisonDialog } from "../../../../src/components/ui/image-comparison-dialog";
import { SimpleDialog } from "../../../../src/components/SimpleDialog";
import { TermsModal } from "../../../../src/components/TermsModal";
import { SizeSelectionModal } from "../../../../src/components/SizeSelectionModal";
import { BoardOverlayIntro } from "./BoardIntro";
import { BoardDialogsSheets } from "./BoardDialogsSheets";
import { BoardDialog } from "./BoardDialog";
import { BoardSimpleDialog } from "./BoardSimpleDialog";
import { BoardSheet } from "./BoardSheet";
import { BoardDrawer } from "./BoardDrawer";
import { BoardPopoversMenus } from "./BoardPopoversMenus";
import { BoardImageComparison } from "./BoardImageComparison";
import { BoardDesignSystemDebt } from "./BoardDebt";
import { BoardTermsModal } from "./BoardTermsModal";
import { BoardSizeSelectionModal } from "./BoardSizeSelectionModal";
import {
  DialogPreview,
  SheetPreview,
  DrawerPreview,
  PopoverPreview,
  TooltipPreview,
  DropdownMenuPreview,
  SimpleDialogPreview,
  ImageComparisonPreview,
  DismissButtonPreview,
  TermsModalPreview,
  SizeSelectionModalPreview,
} from "./Previews";

export default function OverlaysCanvas() {
  return (
    <Canvas name="Design System Overlays">
      <Storyboard id="BoardOverlayIntro" name="Overlays — Intro" component={BoardOverlayIntro} layout={{ x: 0, y: 0, width: 900, height: 700 }} />
      <Storyboard id="BoardDialogsSheets" name="Dialog, sheet and drawer" component={BoardDialogsSheets} layout={{ x: 950, y: 0, width: 1000, height: 800 }} />
      <Storyboard id="BoardDialog" name="Dialog" component={BoardDialog} layout={{ x: 2000, y: 0, width: 1000, height: 800 }} />
      <Storyboard id="BoardSimpleDialog" name="SimpleDialog" component={BoardSimpleDialog} layout={{ x: 0, y: 850, width: 1000, height: 800 }} />
      <Storyboard id="BoardSheet" name="Sheet" component={BoardSheet} layout={{ x: 1050, y: 850, width: 1000, height: 800 }} />
      <Storyboard id="BoardDrawer" name="Drawer" component={BoardDrawer} layout={{ x: 2100, y: 850, width: 1000, height: 800 }} />
      <Storyboard id="BoardPopoversMenus" name="Popover, tooltip and menu" component={BoardPopoversMenus} layout={{ x: 0, y: 1700, width: 1000, height: 800 }} />
      <Storyboard id="BoardImageComparison" name="Image comparison" component={BoardImageComparison} layout={{ x: 1050, y: 1700, width: 1000, height: 800 }} />
      <Storyboard id="BoardDesignSystemDebt" name="Overlays — Design System Debt" component={BoardDesignSystemDebt} layout={{ x: 2100, y: 1700, width: 1100, height: 1000 }} />
      <Storyboard id="BoardTermsModal" name="Terms modal" component={BoardTermsModal} layout={{ x: 0, y: 2750, width: 1000, height: 850 }} />
      <Storyboard id="BoardSizeSelectionModal" name="Size selection modal" component={BoardSizeSelectionModal} layout={{ x: 1050, y: 2750, width: 1100, height: 850 }} />
    </Canvas>
  );
}

defineAsset(Dialog, {
  libraries: ["Design System"],
  usageInstructions: "Modal window for a focused decision, confirmation or form. Use Sheet for side panels and Drawer for a draggable surface.",
  variants: {
    "Confirmation dialog": { render: () => <DialogPreview /> },
  },
});

defineAsset(SimpleDialog, {
  libraries: ["Design System"],
  usageInstructions: "Legacy lightweight modal used in the terms and Room Redesign flows. Prefer the shared Dialog where modal focus and keyboard behavior are required.",
  variants: {
    "Open sample": { render: () => <SimpleDialogPreview /> },
  },
});

defineAsset(Sheet, {
  libraries: ["Design System"],
  usageInstructions: "Dialog-backed panel attached to a physical edge, such as a basket or mobile navigation. Use Dialog for centered decisions.",
  variants: {
    "Basket panel": { render: () => <SheetPreview /> },
  },
});

defineAsset(Drawer, {
  libraries: ["Design System"],
  usageInstructions: "Vaul drawer for draggable panels, especially touch-first mobile flows. Use Sheet for a fixed side panel.",
  variants: {
    "Bottom drawer": { render: () => <DrawerPreview /> },
  },
});

defineAsset(Popover, {
  libraries: ["Design System"],
  usageInstructions: "Anchored contextual detail or lightweight choice near its trigger. Use Tooltip for brief help and DropdownMenu for actions.",
  variants: {
    "Choice detail": { render: () => <PopoverPreview /> },
  },
});

defineAsset(Tooltip, {
  libraries: ["Design System"],
  usageInstructions: "Short supplemental text tied to a control. Use Popover for interactive content.",
  variants: {
    "Help text": { render: () => <TooltipPreview /> },
  },
});

defineAsset(DropdownMenu, {
  libraries: ["Design System"],
  usageInstructions: "A trigger-led menu of secondary actions. Use Popover for a small interactive panel.",
  variants: {
    "Actions": { render: () => <DropdownMenuPreview /> },
  },
});

defineAsset(OverlayDismissButton, {
  libraries: ["Design System"],
  usageInstructions: "Accessible close button for an overlay. Use through the dialog, sheet or drawer close slot when those primitives provide it.",
  variants: {
    "Close overlay": { render: () => <DismissButtonPreview /> },
  },
});

defineAsset(ImageComparisonDialog, {
  libraries: ["Design System"],
  usageInstructions: "Fullscreen before and after image comparison. Requires opener ref, image render functions and an onClose handler; use this when the user needs to inspect actual output images.",
  variants: {
    "Room comparison": { render: () => <ImageComparisonPreview /> },
  },
});

defineAsset(TermsModal, {
  libraries: ["Design System"],
  usageInstructions: "Localized terms and privacy disclosure shown during user consent flows. Reuse its policy copy when that exact consent context applies; use the shared Dialog for new generic modal decisions.",
  variants: {
    "Terms and privacy": { render: () => <TermsModalPreview /> },
  },
});

defineAsset(SizeSelectionModal, {
  libraries: ["Design System"],
  usageInstructions: "Product-size selection shown before Try-On when multiple sizes are available. Pass the real size list and handle the selected size in the caller.",
  variants: {
    "Two rug sizes": { render: () => <SizeSelectionModalPreview /> },
  },
});
