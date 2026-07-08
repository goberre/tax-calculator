import LandingPage from "@/components/LandingPage";
import {
  buildLandingMetadata,
  freelancerLanding,
} from "@/config/landingPages";

export const metadata = buildLandingMetadata(freelancerLanding);

export default function FreelancerPage() {
  return <LandingPage config={freelancerLanding} />;
}
