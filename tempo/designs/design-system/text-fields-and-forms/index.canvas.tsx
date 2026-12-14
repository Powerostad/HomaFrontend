import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { defineAsset } from "tempo-sdk/assets";
import { Calendar } from "../../../../src/components/ui/calendar";
import { Command, CommandDialog } from "../../../../src/components/ui/command";
import { Field } from "../../../../src/components/ui/field";
import { Form } from "../../../../src/components/ui/form";
import { Input } from "../../../../src/components/ui/input";
import { InputOTP } from "../../../../src/components/ui/input-otp";
import { Label } from "../../../../src/components/ui/label";
import { Select } from "../../../../src/components/ui/select";
import { Textarea } from "../../../../src/components/ui/textarea";
import { PartnershipFields } from "../../../../src/pages/Collaboration/PartnershipFields";
import { CommandAssetPreview, CommandDialogAssetPreview, FieldAssetPreview, FormAssetPreview, InputOTPAssetPreview, PartnershipFieldsAssetPreview, SelectAssetPreview } from "./AssetRenderExamples";
import Boardtextfieldsintro from "./BoardTextFieldsIntro";
import BoardFormChoices from "./BoardFormChoices";
import BoardCommandSearch from "./BoardCommandSearch";
import BoardOTP from "./BoardOTP";
import BoardFormComposition from "./BoardFormComposition";
import BoardPartnershipFields from "./BoardPartnershipFields";
import BoardCommandDialog from "./BoardCommandDialog";
import BoardDesignSystemDebt from "./BoardDesignSystemDebt";

export default function TextFieldsAndFormsCanvas() {
  return (
    <Canvas name="Text fields and forms" backgroundColor="#232323">
      <Storyboard
        id="BoardTextFieldsIntro"
        name="Text fields and forms — Intro"
        component={Boardtextfieldsintro}
        layout={{ x: 0, y: 0, width: 1000, height: 950 }}
      />
      <Storyboard
        id="BoardTextFieldsSelectCalendar"
        name="Text fields and forms — Select and date fields"
        component={BoardFormChoices}
        layout={{ x: 1050, y: 0, width: 1000, height: 950 }}
      />
      <Storyboard
        id="BoardTextFieldsCommandSearch"
        name="Text fields and forms — Command and search"
        component={BoardCommandSearch}
        layout={{ x: 0, y: 1850, width: 1000, height: 850 }}
      />
      <Storyboard
        id="BoardTextFieldsOTP"
        name="Text fields and forms — One-time code"
        component={BoardOTP}
        layout={{ x: 2100, y: 0, width: 900, height: 650 }}
      />
      <Storyboard
        id="BoardTextFieldsFormComposition"
        name="Text fields and forms — Form composition"
        component={BoardFormComposition}
        layout={{ x: 0, y: 1000, width: 1000, height: 700 }}
      />
      <Storyboard
        id="BoardTextFieldsPartnershipFields"
        name="Text fields and forms — Partnership fields"
        component={BoardPartnershipFields}
        layout={{ x: 1050, y: 1000, width: 1200, height: 1250 }}
      />
      <Storyboard
        id="BoardTextFieldsCommandDialog"
        name="Text fields and forms — Command dialog"
        component={BoardCommandDialog}
        layout={{ x: 2300, y: 1000, width: 1000, height: 800 }}
      />
      <Storyboard
        id="BoardTextFieldsDebt"
        name="Text fields and forms — Design system debt"
        component={BoardDesignSystemDebt}
        layout={{ x: 3400, y: 1000, width: 1450, height: 2200 }}
      />
    </Canvas>
  );
}

defineAsset(Input, {
  libraries: ["Design System"],
  usageInstructions: "Single-line text entry for names, preferences and numbers. Use Textarea for multi-line content and Field to associate labels and messages.",
  variants: {
    "Room name": { props: { id: "preview-name", dir: "auto", placeholder: "پذیرایی" } },
    Budget: { props: { id: "guided-budget", type: "number", min: 0, step: 1 } },
  },
});

defineAsset(Textarea, {
  libraries: ["Design System"],
  usageInstructions: "Multi-line text entry for notes and messages. Use Input for one-line values.",
  variants: {
    "Guided note": { props: { id: "guided-note", rows: 3, maxLength: 2000 } },
    "Studio message": { props: { id: "studio-message", rows: 2 } },
  },
});

defineAsset(Label, {
  libraries: ["Design System"],
  usageInstructions: "Accessible label for a form control. Use Field when the control also needs description or error associations.",
  variants: {
    "Room name": { props: { children: "نام اتاق" } },
  },
});

defineAsset(Field, {
  libraries: ["Design System"],
  usageInstructions: "Label and associate a control with optional description and validation messages. Use only with a child render function that applies the supplied control props.",
  variants: {
    "Room name": {
      render: () => <FieldAssetPreview />,
    },
  },
});

defineAsset(Select, {
  libraries: ["Design System"],
  usageInstructions: "Choose one value from a short list. Use the native select when browser-native behavior is required.",
  variants: {
    "Product type": {
      render: () => <SelectAssetPreview />,
    },
  },
});

defineAsset(Calendar, {
  libraries: ["Design System"],
  usageInstructions: "Month calendar for choosing dates. No production callsite was found in src/; compose only where a date input is needed.",
  variants: {
    Default: { props: {} },
  },
});

defineAsset(Command, {
  libraries: ["Design System"],
  usageInstructions: "Composable command menu for searching a short list. No production callsite was found in src/; add items only when a real command set exists.",
  variants: {
    "Empty search": { render: () => <CommandAssetPreview /> },
  },
});

defineAsset(CommandDialog, {
  libraries: ["Design System"],
  usageInstructions: "Modal presentation for Command. No production callsite was found in src/; use the shared Command root if a command palette is introduced.",
  variants: {
    "Open empty palette": { render: () => <CommandDialogAssetPreview /> },
  },
});

defineAsset(InputOTP, {
  libraries: ["Design System"],
  usageInstructions: "Segmented one-time-code input with the six-digit SMS settings used by AuthModal. Preserve its normalization, autofill, retry and loading behavior when evaluating it for production.",
  variants: {
    "Six-digit SMS": { render: () => <InputOTPAssetPreview /> },
  },
});

defineAsset(Form, {
  libraries: ["Design System"],
  usageInstructions: "React Hook Form provider used with FormField and its label, control and message parts. No production JSX callsite was found in src/.",
  variants: {
    "Partnership name field": { render: () => <FormAssetPreview /> },
  },
});

defineAsset(PartnershipFields, {
  libraries: ["Design System"],
  usageInstructions: "Production collaboration-partner details fields. Render inside a form and the app i18n provider; do not reuse outside the partner intake flow.",
  variants: {
    "Partner details": { render: () => <PartnershipFieldsAssetPreview /> },
  },
});
