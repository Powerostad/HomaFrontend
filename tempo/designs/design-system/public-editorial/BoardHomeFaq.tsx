import type { CSSProperties } from "react";
import { HomeFaqPreview } from "./Previews";

export default function HomeFaqBoard({ className, style }: { className?: string; style?: CSSProperties }) {
  return <HomeFaqPreview className={className} style={style} />;
}
