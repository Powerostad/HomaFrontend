import {
  Command,
  CommandInput,
  CommandList,
} from "../../../../src/components/ui/command";
import { Page, Sample } from "./Chrome";

export default function BoardCommandSearch() {
  return (
    <Page
      title="جستجو و فهرست دستورها"
      description="Command ورودی جستجو و فهرست نتیجه‌ها را کنار هم قرار می‌دهد. در کد برنامه نمونهٔ فراخوانی Command پیدا نشد."
    >
      <Sample label="Command · empty list">
        <Command>
          <CommandInput />
          <CommandList />
        </Command>
      </Sample>
    </Page>
  );
}
