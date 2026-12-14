import { defineAsset } from "tempo-sdk/assets";
import { Canvas, Storyboard } from "tempo-sdk/canvas";
import BoardFoundations from "./BoardFoundations";
import BoardTypographyLayout from "./BoardTypographyLayout";
import BoardShapeMotionIcons from "./BoardShapeMotionIcons";
import BoardDebt from "./BoardDebt";

export default function FoundationsCanvas() {
  return (
    <Canvas name="Foundations" backgroundColor="#E6E0D4">
      <Storyboard
        id="FoundationsColor"
        name="Foundations · Color"
        component={BoardFoundations}
        layout={{ x: 0, y: 0 }}
      />
      <Storyboard
        id="FoundationsTypographyLayout"
        name="Foundations · Typography & layout"
        component={BoardTypographyLayout}
        layout={{ x: 1640, y: 0 }}
      />
      <Storyboard
        id="FoundationsShapeMotionIcons"
        name="Foundations · Shape, motion & icons"
        component={BoardShapeMotionIcons}
        layout={{ x: 3280, y: 0 }}
      />
      <Storyboard
        id="FoundationsDebt"
        name="Foundations · Design System Debt"
        component={BoardDebt}
        layout={{ x: 4920, y: 0 }}
      />
    </Canvas>
  );
}

defineAsset(FoundationsCanvas, {
  libraries: ["Design System"],
  usageInstructions: "Reference canvas for HOMA color, type, spacing, layout, shape, elevation, motion and icon foundations. Start here for token values and theme behavior; keep the Logo component in the App Shell canvas.",
});
