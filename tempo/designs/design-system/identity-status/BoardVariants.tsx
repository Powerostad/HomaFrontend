import { Avatar, AvatarFallback, AvatarImage } from "../../../../src/components/ui/avatar";
import { Badge } from "../../../../src/components/ui/badge";
import { HeaderBadge, HomaAvatar } from "../../../../src/pages/RoomRedesign/components/chat";
import { Page, Samples, Section } from "./Chrome";

export function BoardVariants() {
  return (
    <Page title="حالت‌های هویت و وضعیت">
      <Section title="Badge · چهار حالت تعریف‌شده">
        <Samples>
          <Badge variant="default">پیشنهادی</Badge>
          <Badge variant="secondary">پیشنهادی</Badge>
          <Badge variant="destructive">پیشنهادی</Badge>
          <Badge variant="outline">پیشنهادی</Badge>
        </Samples>
      </Section>
      <Section title="Avatar · تصویر و جایگزین">
        <Samples>
          <Avatar>
            <AvatarImage src="/icons/homa-icon-192.png" alt="هما" />
            <AvatarFallback>هما</AvatarFallback>
          </Avatar>
          <span className="text-sm text-content-secondary">نشان موجود هما از دارایی عمومی پروژه</span>
        </Samples>
      </Section>
      <Section title="نشان‌های دستیار در Room Redesign">
        <Samples>
          <div className="flex items-center gap-3 rounded-lg border border-border-subtle p-4">
            <HomaAvatar />
            <span className="text-sm">دستیار هما · اندازهٔ پیش‌فرض ۲۸</span>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-border-subtle p-4">
            <HeaderBadge />
            <span className="text-sm">نشان سربرگ · آیکون پیش‌فرض</span>
          </div>
        </Samples>
      </Section>
    </Page>
  );
}
