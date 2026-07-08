import JsonLd from "@/components/JsonLd";
import BlogSection from "@/components/BlogSection";
import RelatedCalculators from "@/components/RelatedCalculators";
import SeoContent from "@/components/SeoContent";
import TaxCalculatorClient from "@/components/TaxCalculatorClient";

export default function Home() {
  return (
    <>
      <JsonLd />
      <TaxCalculatorClient />
      <SeoContent />
      <RelatedCalculators />
      <BlogSection />
    </>
  );
}
