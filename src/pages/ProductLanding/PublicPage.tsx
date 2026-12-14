import { Footer } from "../../components/Footer";
import { HomeNavigation } from "../../components/HomeNavigation";
import { HomeScrollExperience } from "./components/HomeScrollExperience";
import { HomePricing } from "./components/HomePricing";

export interface ProductLandingContentProps {
  onStudioStart?: () => void;
}

/** Shared public content for the initial document and interactive homepage.
 * The canvas for this component is at tempo/designs/design-system/public-editorial/index.canvas.tsx.
 * If you adjust it, keep that canvas and its asset declaration in sync.
 */
export function ProductLandingContent({ onStudioStart }: ProductLandingContentProps) {
  return (
    <main className="flex-grow">
      <HomeScrollExperience onStudioStart={onStudioStart} />
      <HomePricing />
    </main>
  );
}

export function SeoProductLandingPage() {
  return <div className="homa-homepage min-h-screen flex flex-col"><HomeNavigation /><ProductLandingContent /><Footer /></div>;
}
