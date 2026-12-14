import type { CSSProperties } from "react";
import { AudienceNavigationPreview, RoomEntrySectionPreview, StylePhotoHomePreview, StylePhotoHostsPreview } from "./Previews";
import { Page, Panel, Source } from "./Chrome";

export default function HostPatterns({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <Page
      title="مسیرهای میزبان"
      description="دو الگوی عمومی در صفحهٔ فعال میزبان: انتخاب مقصد و انتخاب فضا. هر دو از کامپوننت تولیدی استفاده می‌کنند."
      className={className ?? "w-[1240px]"}
      style={style}
    >
      <Panel title="AudienceNavigation · hosts">
        <AudienceNavigationPreview className="homa-homepage w-full bg-surface-page p-6" host />
        <Source>src/pages/ProductLanding/HostsLandingContent.tsx:13</Source>
      </Panel>
      <Panel title="StylePhoto · home and hosts">
        <div className="flex flex-wrap gap-4"><StylePhotoHomePreview /><StylePhotoHostsPreview /></div>
        <Source>src/pages/ProductLanding/HostsLandingContent.tsx:18 · src/pages/ProductLanding/components/RoomEntrySection.tsx:20</Source>
      </Panel>
      <Panel title="RoomEntrySection · host">
        <RoomEntrySectionPreview className="h-[720px] w-full overflow-y-auto" host />
        <Source>src/pages/ProductLanding/HostsLandingContent.tsx:26</Source>
      </Panel>
    </Page>
  );
}
