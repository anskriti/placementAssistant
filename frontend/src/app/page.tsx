import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { EditorialSections } from "@/components/landing/EditorialSections";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-ivory">
      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <EditorialSections />
      </main>
    </div>
  );
}
