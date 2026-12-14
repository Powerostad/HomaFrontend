import type { CSSProperties } from "react";
import { HostsLandingContentPreview } from "./Previews";

export default function HostsContent({ className, style }: { className?: string; style?: CSSProperties }) {
  return <HostsLandingContentPreview className={className} style={style} />;
}
