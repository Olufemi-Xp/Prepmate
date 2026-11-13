import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { WorkflowSection } from "@/components/landing/WorkflowSection";
import { ModulePreviewSection } from "@/components/landing/ModulePreviewSection";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-content-primary flex flex-col">
      {/* Global Navigation Bar */}
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <HeroSection />

        {/* Feature Highlights Grid */}
        <FeaturesSection />

        {/* Workflow & Grade Tiers */}
        <WorkflowSection />

        {/* Interactive 4-Module Output Preview */}
        <ModulePreviewSection />

        {/* Bottom Conversion CTA Banner */}
        <section className="py-20 border-t border-border bg-surface">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-content-primary tracking-tight">
              Start planning your next class
            </h2>
            <p className="text-base sm:text-lg text-content-secondary max-w-xl mx-auto leading-relaxed">
              Upload your curriculum materials or type your topic notes to generate all four modules.
            </p>
            <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/signup">
                <Button
                  size="lg"
                  className="font-semibold px-7 h-11"
                >
                  Create account
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-11"
                >
                  Sign in
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Global Brand Footer */}
      <Footer />
    </div>
  );
}
