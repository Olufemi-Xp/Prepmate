"use client";

import React from "react";
import {
  Camera,
  Layers,
  GraduationCap,
  Tv,
  FileDown,
  History,
} from "lucide-react";

const capabilities = [
  {
    icon: Camera,
    title: "Document OCR and image reading",
    description:
      "Upload physical textbook photos, handwritten lesson notes, or syllabus PDFs. Vision models transcribe and extract the core concepts directly.",
  },
  {
    icon: Layers,
    title: "Four synchronized modules",
    description:
      "Every generated plan produces an in-depth lesson note, a summary recap, interactive classroom exercises, and a structured homework assignment.",
  },
  {
    icon: GraduationCap,
    title: "Differentiated grade bands",
    description:
      "Adjust reading complexity, conceptual vocabulary, and exercise difficulty across four distinct primary and secondary grade tiers.",
  },
  {
    icon: Tv,
    title: "Classroom presentation mode",
    description:
      "Launch a clean, distraction-free slide deck on any classroom projector, board, or tablet with standard keyboard controls.",
  },
  {
    icon: FileDown,
    title: "Word and PDF downloads",
    description:
      "Download formatted Microsoft Word (.docx) and PDF files complete with curriculum headers, lesson tables, and page counts.",
  },
  {
    icon: History,
    title: "Searchable lesson library",
    description:
      "All generated plans persist to your workspace. Filter by grade tier or search by keyword to revisit and reuse previous materials.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 bg-surface/40 border-y border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14 space-y-3">
          <p className="text-xs font-semibold text-brand tracking-normal">
            Capabilities
          </p>
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-content-primary tracking-tight">
            Built for everyday classroom teaching
          </h2>
          <p className="text-base text-content-secondary leading-relaxed">
            From raw curriculum material to formatted student handouts in four steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {capabilities.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="space-y-3 p-1"
              >
                <div className="h-9 w-9 rounded-md bg-canvas border border-border flex items-center justify-center text-content-primary">
                  <Icon className="h-4 w-4" />
                </div>

                <h3 className="text-base font-semibold text-content-primary">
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
    </section>
  );
}
