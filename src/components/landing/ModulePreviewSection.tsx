"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { BookOpen, FileText, Activity, Home, ArrowRight, Check } from "lucide-react";

export function ModulePreviewSection() {
  const [activeTab, setActiveTab] = useState("note");

  return (
    <section id="modules" className="py-20 md:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12 space-y-3">
          <p className="text-xs font-semibold text-brand tracking-normal">
            Structure
          </p>
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-content-primary tracking-tight">
            Four aligned modules in every plan
          </h2>
          <p className="text-base text-content-secondary leading-relaxed">
            Every output gives you an in-depth lesson note, a summary, class exercises, and an assignment.
          </p>
        </div>

        {/* Tabbed Preview Card */}
        <div className="max-w-4xl rounded-lg border border-border bg-surface shadow-sm overflow-hidden">
          {/* Header Bar */}
          <div className="border-b border-border bg-canvas/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs text-content-secondary font-medium">
                Sample lesson plan / Primary 4 to 6
              </div>
              <h3 className="text-base sm:text-lg font-heading font-semibold text-content-primary mt-1">
                Fractions: addition and subtraction with like denominators
              </h3>
            </div>

            <Link href="/signup">
              <Button size="sm" variant="primary" className="font-medium">
                Create a plan
                <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          </div>

          {/* Module Tabs */}
          <div className="p-4 sm:p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full grid grid-cols-2 sm:grid-cols-4 h-auto p-1.5 gap-1">
                <TabsTrigger value="note" className="flex items-center gap-2 py-2">
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span>1. Lesson note</span>
                </TabsTrigger>
                <TabsTrigger value="summary" className="flex items-center gap-2 py-2">
                  <FileText className="h-4 w-4 shrink-0" />
                  <span>2. Summary</span>
                </TabsTrigger>
                <TabsTrigger value="exercise" className="flex items-center gap-2 py-2">
                  <Activity className="h-4 w-4 shrink-0" />
                  <span>3. Class exercise</span>
                </TabsTrigger>
                <TabsTrigger value="assignment" className="flex items-center gap-2 py-2">
                  <Home className="h-4 w-4 shrink-0" />
                  <span>4. Assignment</span>
                </TabsTrigger>
              </TabsList>

              {/* Module 1 Content */}
              <TabsContent value="note" className="mt-6 space-y-4">
                <div className="rounded-lg border border-border bg-canvas p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <h4 className="font-heading font-bold text-base text-content-primary">
                      Module 1: Lesson note
                    </h4>
                    <span className="text-xs text-content-muted">Time: 30 minutes</span>
                  </div>
                  <div className="space-y-3 text-sm text-content-secondary leading-relaxed prose-readable">
                    <p>
                      <strong>Learning objectives:</strong> By the end of this 45-minute lesson, students will be able to add and subtract fractions with identical denominators and represent the operations visually using strip diagrams.
                    </p>
                    <p>
                      <strong>Concept introduction:</strong> When fractions share the same denominator, their parts are the exact same size. Think of a pizza cut into 8 equal slices. If you have 3 slices (3/8) and your friend gives you 2 slices (2/8), you still have eighths. You simply count the total number of slices: 3 + 2 = 5 slices, or 5/8 of the pizza.
                    </p>
                    <div className="rounded-md bg-surface p-4 border border-border text-xs space-y-1">
                      <p className="font-semibold text-content-primary">The rule of like denominators:</p>
                      <p className="font-mono text-brand">Add or subtract the numerators. Keep the denominator the same.</p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Module 2 Content */}
              <TabsContent value="summary" className="mt-6 space-y-4">
                <div className="rounded-lg border border-border bg-canvas p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <h4 className="font-heading font-bold text-base text-content-primary">
                      Module 2: Summary
                    </h4>
                    <span className="text-xs text-content-muted">Handout or whiteboard view</span>
                  </div>
                  <ul className="space-y-3 text-sm text-content-secondary">
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-status-success-text shrink-0 mt-0.5" />
                      <span><strong>Denominator stays constant.</strong> Never add or subtract the bottom numbers when they are equal.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-status-success-text shrink-0 mt-0.5" />
                      <span><strong>Numerator tells the count.</strong> Only calculate across the top numbers (for example, 2/6 + 3/6 = 5/6).</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-status-success-text shrink-0 mt-0.5" />
                      <span><strong>Simplification step.</strong> Check if your answer can be reduced (for example, 4/8 becomes 1/2).</span>
                    </li>
                  </ul>
                </div>
              </TabsContent>

              {/* Module 3 Content */}
              <TabsContent value="exercise" className="mt-6 space-y-4">
                <div className="rounded-lg border border-border bg-canvas p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <h4 className="font-heading font-bold text-base text-content-primary">
                      Module 3: Class exercises
                    </h4>
                    <span className="text-xs text-content-muted">Pair work, 15 minutes</span>
                  </div>
                  <div className="space-y-4 text-sm text-content-secondary">
                    <div className="space-y-2">
                      <p className="font-semibold text-content-primary">Activity A: Whiteboard warm-up</p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div className="p-3 rounded-md bg-surface border border-border text-center font-mono text-xs">
                          1/5 + 2/5 = ?
                        </div>
                        <div className="p-3 rounded-md bg-surface border border-border text-center font-mono text-xs">
                          7/10 - 4/10 = ?
                        </div>
                        <div className="p-3 rounded-md bg-surface border border-border text-center font-mono text-xs">
                          3/8 + 5/8 = ?
                        </div>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-content-primary">Activity B: Pizza challenge</p>
                      <p className="text-xs leading-relaxed">
                        In pairs, student A shades a fraction bar representing cheese pizza, student B shades pepperoni, and they combine their strips to solve word problem cards.
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Module 4 Content */}
              <TabsContent value="assignment" className="mt-6 space-y-4">
                <div className="rounded-lg border border-border bg-canvas p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <h4 className="font-heading font-bold text-base text-content-primary">
                      Module 4: Homework assignment
                    </h4>
                    <span className="text-xs text-content-muted">Printable worksheet</span>
                  </div>
                  <div className="space-y-3 text-sm text-content-secondary">
                    <p className="font-semibold text-content-primary">Section 1: Calculations</p>
                    <ol className="list-decimal pl-5 space-y-1 text-xs font-mono">
                      <li>2/7 + 3/7 = _______</li>
                      <li>9/12 - 5/12 = _______</li>
                      <li>4/9 + 2/9 = _______</li>
                    </ol>
                    <p className="font-semibold text-content-primary pt-2">Section 2: Word problem</p>
                    <p className="text-xs leading-relaxed bg-surface p-3 rounded-md border border-border">
                      Maya poured 3/10 liter of juice into a pitcher. Her brother Leo added another 4/10 liter of juice. How much total juice is in the pitcher? Show your work with a fraction bar diagram.
                    </p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </section>
  );
}

