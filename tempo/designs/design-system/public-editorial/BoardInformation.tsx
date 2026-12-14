import type { CSSProperties } from "react";
import { InformationPagePreview } from "./Previews";

export default function InformationBoard({ className, style }: { className?: string; style?: CSSProperties }) {
  return <InformationPagePreview page="terms" className={className} style={style} />;
}
