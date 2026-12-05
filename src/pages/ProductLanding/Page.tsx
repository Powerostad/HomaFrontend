import { useEffect } from "react";

// Shared Components
import { Footer } from "../../components/Footer";
import { Header } from "../../components/Header";

// Above-the-fold Components (loaded immediately)
import { ProductLandingContent } from "./PublicPage";
import { homepageMetadata } from "./metadata";
import { trackHomepageOrganicLanding, trackHomepageStudioClick } from "@/analytics/studioFunnel";

import { useSeo } from "@/hooks/useSeo";

export function ProductLandingPage() {
  useSeo(homepageMetadata);

  useEffect(() => {
    trackHomepageOrganicLanding();
  }, []);

  return (
    <div className="homa-homepage min-h-screen flex flex-col">
      <Header editorial hideSpacer />
      <ProductLandingContent onStudioStart={trackHomepageStudioClick} />
      <Footer />
    </div>
  );
}
