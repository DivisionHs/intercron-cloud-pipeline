import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { DiagnosticSection } from "@/components/DiagnosticSection";
import { ArchitectureSection } from "@/components/ArchitectureSection";
import { ProposalSection } from "@/components/ProposalSection";
import { PrerequisitesSection } from "@/components/PrerequisitesSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <DiagnosticSection />
        <ArchitectureSection />
        <ProposalSection />
        <PrerequisitesSection />
      </main>
      <Footer />
    </>
  );
}
