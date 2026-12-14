import type { CSSProperties } from "react";
import { FAQPagePreview } from "./Previews";

export default function FaqPageBoard({ className, style }: { className?: string; style?: CSSProperties }) {
  return <FAQPagePreview className={className} style={style} />;
}
