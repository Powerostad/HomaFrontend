import { Canvas, Storyboard } from "tempo-sdk/canvas";
import { Actions } from "./Actions";
import { IdentityStatus } from "./IdentityStatus";
import { SelectionControls } from "./SelectionControls";
import { Fields } from "./Fields";
import { Feedback } from "./Feedback";
import { Overlays } from "./Overlays";
import { Foundations } from "./Foundations";
import { Navigation } from "./Navigation";
import { ContentData } from "./ContentData";
import { Commerce } from "./Commerce";
import { StudioIntake } from "./StudioIntake";
import { StudioResults } from "./StudioResults";
import { Editorial } from "./Editorial";
import { Account } from "./Account";
import { AppShell } from "./AppShell";

export default function HomaDesignSystemCanvas() {
  return (
    <Canvas name="Design system" backgroundColor="#232323">
      <Storyboard
        id="HomaOverviewActions"
        name="Actions"
        component={Actions}
        layout={{ x: 0, y: 0, width: 760, height: 480 }}
      />
      <Storyboard
        id="HomaOverviewIdentityStatus"
        name="Identity and status"
        component={IdentityStatus}
        layout={{ x: 810, y: 0, width: 760, height: 480 }}
      />
      <Storyboard
        id="HomaOverviewSelectionControls"
        name="Selection controls"
        component={SelectionControls}
        layout={{ x: 1620, y: 0, width: 760, height: 480 }}
      />
      <Storyboard
        id="HomaOverviewFields"
        name="Text fields and forms"
        component={Fields}
        layout={{ x: 0, y: 530, width: 760, height: 480 }}
      />
      <Storyboard
        id="HomaOverviewFeedback"
        name="Feedback"
        component={Feedback}
        layout={{ x: 810, y: 530, width: 760, height: 480 }}
      />
      <Storyboard
        id="HomaOverviewOverlays"
        name="Overlays"
        component={Overlays}
        layout={{ x: 1620, y: 530, width: 760, height: 480 }}
      />
      <Storyboard
        id="HomaOverviewFoundations"
        name="Foundations"
        component={Foundations}
        layout={{ x: 0, y: 1060, width: 760, height: 480 }}
      />
      <Storyboard
        id="HomaOverviewNavigation"
        name="Navigation"
        component={Navigation}
        layout={{ x: 810, y: 1060, width: 760, height: 480 }}
      />
      <Storyboard
        id="HomaOverviewContentData"
        name="Content and data"
        component={ContentData}
        layout={{ x: 1620, y: 1060, width: 760, height: 480 }}
      />
      <Storyboard
        id="HomaOverviewCommerce"
        name="Commerce"
        component={Commerce}
        layout={{ x: 0, y: 1590, width: 760, height: 480 }}
      />
      <Storyboard
        id="HomaOverviewStudioIntake"
        name="Studio intake and conversation"
        component={StudioIntake}
        layout={{ x: 810, y: 1590, width: 760, height: 480 }}
      />
      <Storyboard
        id="HomaOverviewStudioResults"
        name="Studio results"
        component={StudioResults}
        layout={{ x: 1620, y: 1590, width: 760, height: 480 }}
      />
      <Storyboard
        id="HomaOverviewEditorial"
        name="Public editorial"
        component={Editorial}
        layout={{ x: 0, y: 2120, width: 760, height: 480 }}
      />
      <Storyboard
        id="HomaOverviewAccount"
        name="Account and authentication"
        component={Account}
        layout={{ x: 810, y: 2120, width: 760, height: 480 }}
      />
      <Storyboard
        id="HomaOverviewAppShell"
        name="App shell"
        component={AppShell}
        layout={{ x: 1620, y: 2120, width: 760, height: 480 }}
      />
    </Canvas>
  );
}
