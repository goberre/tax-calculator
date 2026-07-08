import LandingPage from "@/components/LandingPage";
import {
  buildLandingMetadata,
  businessLanding,
} from "@/config/landingPages";

export const metadata = buildLandingMetadata(businessLanding);

export default function BusinessPage() {
  return <LandingPage config={businessLanding} />;
}
