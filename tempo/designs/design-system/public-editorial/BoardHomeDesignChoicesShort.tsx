import type { CSSProperties } from "react";
import { HomeDesignChoicesShortPreview } from "./Previews";

export default function HomeDesignChoicesShort({ className, style }: { className?: string; style?: CSSProperties }) {
  return <HomeDesignChoicesShortPreview className={className} style={style} />;
}
