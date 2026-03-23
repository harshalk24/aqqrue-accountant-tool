import { Hero } from "@/components/marketing/Hero";
import { ProofBar } from "@/components/marketing/ProofBar";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { MetricsStrip } from "@/components/marketing/MetricsStrip";
import { Testimonials } from "@/components/marketing/Testimonials";
import { CTABlock } from "@/components/marketing/CTABlock";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <ProofBar />
      <FeatureGrid />
      <MetricsStrip />
      <Testimonials />
      <CTABlock />
    </>
  );
}
