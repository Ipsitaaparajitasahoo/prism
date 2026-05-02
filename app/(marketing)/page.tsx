import { Navbar } from "@/components/marketing/navbar";
import { Hero } from "@/components/marketing/hero";
import { SocialProofStrip } from "@/components/marketing/social-proof";
import { FeatureGrid } from "@/components/marketing/feature-grid";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { FAQAccordion } from "@/components/marketing/faq";
import { Footer } from "@/components/marketing/footer";

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main id="main" className="flex-1">
        <Hero />
        <SocialProofStrip />
        <FeatureGrid />
        <HowItWorks />
        <FAQAccordion />
      </main>
      <Footer />
    </>
  );
}
