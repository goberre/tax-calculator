import LandingPage from "@/components/LandingPage";
import {
  buildLandingMetadata,
  employeeLanding,
} from "@/config/landingPages";

export const metadata = buildLandingMetadata(employeeLanding);

export default function EmployeePage() {
  return <LandingPage config={employeeLanding} />;
}
