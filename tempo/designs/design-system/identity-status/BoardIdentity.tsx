import { Avatar, AvatarFallback, AvatarImage } from "../../../../src/components/ui/avatar";
import { Badge } from "../../../../src/components/ui/badge";
import { Page, Samples, Section } from "./Chrome";

export function BoardIdentity() {
  return (
    <Page title="هویت و وضعیت">
      <Section title="نمونه‌های زنده">
        <Samples>
          <Badge variant="default">پیشنهادی</Badge>
          <Avatar>
            <AvatarImage src="/icons/homa-icon-192.png" alt="هما" />
            <AvatarFallback>هما</AvatarFallback>
          </Avatar>
        </Samples>
      </Section>
      <Section title="دامنهٔ این خانواده">
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat value="۴" label="حالت برای Badge" />
          <Stat value="۲" label="نشان هویت در Room Redesign" />
          <Stat value="۲" label="سبک برای Chip" />
        </div>
      </Section>
    </Page>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-md border border-border-subtle bg-surface-elevated p-4">
      <div className="text-2xl font-bold">{value}</div>
      <div className="mt-1 text-sm text-content-secondary">{label}</div>
    </div>
  );
}
