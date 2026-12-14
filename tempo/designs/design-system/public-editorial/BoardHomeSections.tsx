import type { CSSProperties } from "react";
import { HomeSectionsPreview } from "./Previews";

export default function HomeSections({ className, style }: { className?: string; style?: CSSProperties }) {
  return <HomeSectionsPreview className={className} style={style} />;
}
