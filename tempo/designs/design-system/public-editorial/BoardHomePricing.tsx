import type { CSSProperties } from "react";
import { HomePricingPreview } from "./Previews";

export default function HomePricingBoard({ className, style }: { className?: string; style?: CSSProperties }) {
  return <HomePricingPreview className={className} style={style} />;
}
