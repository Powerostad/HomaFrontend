import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { StudioHomeIntakePreview } from "../../design-system/studio-intake-and-conversation/StudioHomeIntakePreview";

export default function StudioPhotoIntakeCanvas() {
  return (
    <Canvas name="Studio Photo Intake" backgroundColor="#232323">
      <Storyboard
        id="StudioPhotoIntakeMobile"
        name="Studio photo intake · 390 × 844"
        component={StudioHomeIntakePreview}
        responsive
        layout={{ x: 0, y: 0, width: 390, height: 844 }}
      />
      <Storyboard
        id="StudioPhotoIntakeCompact"
        name="Studio photo intake · 320 × 700"
        component={StudioHomeIntakePreview}
        responsive
        layout={{ x: 450, y: 0, width: 320, height: 700 }}
      />
    </Canvas>
  );
}
