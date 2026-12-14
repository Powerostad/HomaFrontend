import type { CSSProperties } from "react";
import { HomeBeforeBuyingShortPreview } from "./Previews";

export default function HomeBeforeBuyingShort({ className, style }: { className?: string; style?: CSSProperties }) {
  return <HomeBeforeBuyingShortPreview className={className} style={style} />;
}
