"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  Camera,
  FileCheck2,
} from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-5">
          <p className="text-xs font-semibold text-brand tracking-normal">
            For classroom educators
          </p>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold text-content-primary tracking-tight leading-[1.12]">
            Turn textbook pages and curriculum PDFs into complete lesson plans.
          </h1>

          <p className="text-base sm:text-lg text-content-secondary leading-relaxed max-w-2xl">
            Upload a photo of a textbook page, a curriculum PDF, or topic notes. PrepMate generates a structured lesson note, summary, classroom exercises, and homework tailored to your grade tier.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <Link href="/signup">
              <Button size="lg" className="w-full sm:w-auto shadow-sm gap-2 font-semibold">
                Start planning
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a href="#workflow">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                See how it works
              </Button>
            </a>
          </div>
        </div>

        {/* Real Product Interface Showcase */}
        <div className="mt-12 max-w-5xl">
          <div className="rounded-lg border border-border bg-surface p-5 sm:p-6 shadow-sm">
            {/* Header info */}
            <div className="flex flex-wrap items-center justify-between border-b border-border pb-3 mb-5 gap-2">
              <div className="flex items-center gap-2 text-xs text-content-secondary">
                <span className="font-semibold text-content-primary">Sample output</span>
                <span>/</span>
                <span>Primary 4 to 6 Science: The Water Cycle</span>
              </div>
              <Badge variant="success">4 modules ready</Badge>
            </div>

            {/* Split Preview Grid: Input vs 4 Output Modules */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Simulated Teacher Input */}
              <div className="lg:col-span-4 rounded-md border border-border bg-canvas p-4 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-content-secondary">
                  <Camera className="h-4 w-4 text-brand" />
                  <span>Input source</span>
                </div>
                <div className="rounded-md border border-dashed border-border bg-surface p-4 text-center space-y-2">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-brand">
                    <FileCheck2 className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-medium text-content-primary">
                    textbook_water_cycle_p4.jpg
                  </p>
                  <p className="text-[11px] text-content-muted">
                    Photo OCR, Grade: Primary 4 to 6
                  </p>
                </div>
                <div className="text-xs text-content-secondary space-y-1">
                  <span className="font-semibold text-content-primary">Teacher prompt:</span>
                  <p className="italic text-content-muted">
                    &quot;Focus on evaporation and condensation with a fun classroom experiment.&quot;
                  </p>
                </div>
              </div>

              {/* Right Column: 4 Generated Modules Preview */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Module 1: Lesson Note */}
                <div className="rounded-lg border border-border bg-surface p-4 space-y-2 hover:border-brand/40 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-heading font-semibold text-brand uppercase tracking-wider">
                      1. Lesson note
                    </span>
                    <span className="text-[10px] text-content-muted">68ch prose</span>
                  </div>
                  <h4 className="text-sm font-semibold text-content-primary">
                    Understanding the water cycle
                  </h4>
                  <p className="text-xs text-content-secondary leading-relaxed line-clamp-3">
                    Water moves continuously around Earth through three steps: evaporation, condensation, and precipitation.
                  </p>
                </div>

                {/* Module 2: Summary */}
                <div className="rounded-lg border border-border bg-surface p-4 space-y-2 hover:border-brand/40 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-heading font-semibold text-accent-secondary uppercase tracking-wider">
                      2. Summary
                    </span>
                    <span className="text-[10px] text-content-muted">Bullet points</span>
                  </div>
                  <h4 className="text-sm font-semibold text-content-primary">
                    Key takeaways
                  </h4>
                  <ul className="text-xs text-content-secondary space-y-1">
                    <li className="flex items-start gap-1">
                      <span className="text-brand font-bold">•</span>
                      <span>The sun warms liquid into vapor (evaporation)</span>
                    </li>
                    <li className="flex items-start gap-1">
                      <span className="text-brand font-bold">•</span>
                      <span>Vapor cools into cloud droplets (condensation)</span>
                    </li>
                  </ul>
                </div>

                {/* Module 3: Class Exercise */}
                <div className="rounded-lg border border-border bg-surface p-4 space-y-2 hover:border-brand/40 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-heading font-semibold text-status-success-text uppercase tracking-wider">
                      3. Class exercise
                    </span>
                    <span className="text-[10px] text-content-muted">In-class</span>
                  </div>
                  <h4 className="text-sm font-semibold text-content-primary">
                    Cloud in a jar experiment
                  </h4>
                  <p className="text-xs text-content-secondary leading-relaxed line-clamp-3">
                    Students observe condensation using warm water, ice cubes on a jar lid, and hairspray smoke particles to make visible clouds.
                  </p>
                </div>

                {/* Module 4: Assignment */}
                <div className="rounded-lg border border-border bg-surface p-4 space-y-2 hover:border-brand/40 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-heading font-semibold text-content-primary uppercase tracking-wider">
                      4. Assignment
                    </span>
                    <span className="text-[10px] text-content-muted">Take-home</span>
                  </div>
                  <h4 className="text-sm font-semibold text-content-primary">
                    Homework set
                  </h4>
                  <p className="text-xs text-content-secondary leading-relaxed line-clamp-3">
                    Draw and label a three-stage diagram of the water cycle, and track condensation on a cold water bottle overnight.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
