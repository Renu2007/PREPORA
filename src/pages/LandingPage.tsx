import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/navigation/Footer';
import { HeroSection } from '@/components/landing/HeroSection';
import { CapabilitiesGrid } from '@/components/landing/CapabilitiesGrid';
import { FormatsShowcase } from '@/components/landing/FormatsShowcase';
import { WorkflowSection } from '@/components/landing/WorkflowSection';
import { AnalyticsPreviewSection } from '@/components/landing/AnalyticsPreviewSection';
import { CtaBanner } from '@/components/landing/CtaBanner';

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-brand-ivory text-brand-charcoal">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <CapabilitiesGrid />
        <FormatsShowcase />
        <WorkflowSection />
        <AnalyticsPreviewSection />
        <CtaBanner />
      </main>
      <Footer />
    </div>
  );
}
