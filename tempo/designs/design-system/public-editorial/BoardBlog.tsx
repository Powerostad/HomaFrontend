import type { CSSProperties } from "react";
import { BlogArchivePreview, BlogArticlePreview } from "./Previews";
import { Page, Panel, Source } from "./Chrome";

export default function BlogBoard({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <Page
      title="مجلهٔ هما"
      description="یک ریشهٔ production برای آرشیو و مقاله. BlogView در SPA دادهٔ API می‌گیرد و renderer سرور همان view را برای HTML استفاده می‌کند."
      className={className ?? "w-[1760px]"}
      style={style}
    >
      <div className="grid grid-cols-2 items-start gap-5">
        <Panel title="آرشیو">
          <BlogArchivePreview className="h-[880px] w-full overflow-y-auto" />
        </Panel>
        <Panel title="مقاله">
          <BlogArticlePreview className="h-[880px] w-full overflow-y-auto" />
        </Panel>
      </div>
      <Source>src/blog/BlogPage.tsx:11-38 · src/blog/entry.tsx:6-10</Source>
      <p className="text-xs leading-6 text-content-secondary">Fixture از نمونهٔ article در <Source>public/blog/cozy-bedroom-without-new-bed/index.html</Source> و schema موجود در <Source>src/blog/blog.test.tsx</Source> آمده است؛ دادهٔ زندهٔ API نیست.</p>
    </Page>
  );
}
