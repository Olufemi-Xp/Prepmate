"use client";

import React from "react";
import { Upload, SlidersHorizontal, Cpu, Download } from "lucide-react";

const steps = [
  {
    icon: Upload,
    title: "Add source material",
    description:
      "Photograph textbook pages, upload a syllabus chapter as a PDF, or type lesson notes directly.",
  },
  {
    icon: SlidersHorizontal,
    title: "Select grade band",
    description:
      "Choose from four developmental tiers spanning Primary 1 through Secondary 6.",
  },
  {
    icon: Cpu,
    title: "Review generated modules",
    description:
      "Inspect the aligned lesson note, summary, class exercises, and homework in the interactive editor.",
  },
  {
    icon: Download,
    title: "Teach or export",
    description:
      "Switch to full-screen presentation mode for your projector, or export formatted Word and PDF files.",
  },
];

const tiers = [
  {
    tier: "Primary 1–3",
    audience: "Early elementary (ages 6 to 9)",
    focus: "Short sentences, foundational vocabulary, and concrete hands-on activities.",
  },
  {
    tier: "Primary 4–6",
    audience: "Upper elementary (ages 9 to 12)",
    focus: "Step-by-step reasoning, real-world examples, and structured comprehension questions.",
  },
  {
    tier: "Junior Secondary 1–3 (JSS 1–3)",
    audience: "Junior secondary (ages 12 to 15)",
    focus: "Conceptual depth, systematic formulas, and analytical inquiry exercises.",
  },
  {
    tier: "Senior Secondary 1–3 (SSS 1–3)",
    audience: "Senior secondary (ages 15 to 18)",
    focus: "Curriculum proofs, exam-style essay questions, and multi-step problem solving.",
  },
];

export function WorkflowSection() {
  return (
    <section id="workflow" className="py-20 md:py-24 bg-surface/30 border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Step-by-Step Workflow */}
        <div>
          <div className="max-w-2xl mb-12 space-y-3">
            <p className="text-xs font-semibold text-brand tracking-normal">
              Workflow
            </p>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-content-primary tracking-tight">
              From source page to classroom delivery
            </h2>
            <p className="text-base text-content-secondary leading-relaxed">
              Generate structured, grade-appropriate lesson materials in four steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="rounded-lg border border-border bg-surface p-5 space-y-3 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-medium text-content-muted">
                      0{idx + 1}
                    </span>
                    <div className="h-8 w-8 rounded bg-canvas border border-border text-content-primary flex items-center justify-center">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="font-semibold text-base text-content-primary">
                    {item.title}
                  </h3>
                  <p className="text-sm text-content-secondary leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pedagogical Grade Tiers */}
        <div id="grade-tiers" className="border-t border-border pt-16">
          <div className="max-w-2xl mb-10 space-y-3">
            <p className="text-xs font-semibold text-brand tracking-normal">
              Differentiation
            </p>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-content-primary tracking-tight">
              Calibrated across four grade bands
            </h2>
            <p className="text-sm sm:text-base text-content-secondary leading-relaxed">
              Each tier tunes vocabulary, cognitive expectations, and exercise depth for the developmental stage of your students.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {tiers.map((t, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-border bg-surface p-5 space-y-2.5"
              >
                <div className="text-sm font-bold text-content-primary">
                  {t.tier}
                </div>
                <div className="text-xs text-content-muted">
                  {t.audience}
                </div>
                <p className="text-xs text-content-secondary leading-relaxed pt-1">
                  {t.focus}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
