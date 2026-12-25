"use client";

import React, { useMemo, useState } from "react";
import { ImageOff, Maximize2, X, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface VisualIllustrationProps {
  svgCode: string;
  caption?: string;
}

function sanitizeSvg(raw: string): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  const start = trimmed.indexOf("<svg");
  const end = trimmed.lastIndexOf("</svg>");
  if (start === -1 || end === -1 || end <= start) return null;

  let svg = trimmed.slice(start, end + 6);
  // Strip unsafe tags and inline event handlers
  svg = svg
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");

  // Ensure responsive sizing while preserving aspect ratio
  if (!/viewBox=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg viewBox="0 0 640 360"');
  }
  svg = svg.replace(
    /<svg([^>]*)>/i,
    (_m, attrs: string) => {
      const cleaned = attrs
        .replace(/\s(width|height)\s*=\s*("[^"]*"|'[^']*')/gi, "")
        .trim();
      return `<svg ${cleaned} class="w-full h-auto max-h-[360px] block mx-auto" role="img">`;
    }
  );
  return svg;
}

export function VisualIllustration({ svgCode, caption }: VisualIllustrationProps) {
  const [zoomOpen, setZoomOpen] = useState(false);

  const safeSvg = useMemo(() => sanitizeSvg(svgCode), [svgCode]);

  if (!safeSvg) {
    return (
      <div className="my-3 flex items-center gap-2.5 rounded-lg border border-border bg-canvas p-3 text-xs text-content-muted">
        <ImageOff className="h-4 w-4 shrink-0" />
        <span>Visual diagram could not be rendered for this section.</span>
      </div>
    );
  }

  return (
    <>
      <figure className="my-4 overflow-hidden rounded-xl border border-border bg-white dark:bg-slate-50 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/90 px-3.5 py-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
            <Sparkles className="h-3.5 w-3.5 text-brand" />
            <span>{caption || "Visual Illustration"}</span>
          </div>
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 transition-colors"
            title="Enlarge diagram"
          >
            <Maximize2 className="h-3 w-3" />
            <span>Expand</span>
          </button>
        </div>

        <div
          className="p-3 sm:p-4 overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: safeSvg }}
        />
      </figure>

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-w-4xl bg-white dark:bg-slate-50 text-slate-900">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle className="text-base font-heading text-slate-900">
              {caption || "Lesson Visual Diagram"}
            </DialogTitle>
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              aria-label="Close expanded diagram"
            >
              <X className="h-4 w-4" />
            </button>
          </DialogHeader>
          <div
            className="p-2 sm:p-4 max-h-[75vh] overflow-auto"
            dangerouslySetInnerHTML={{ __html: safeSvg }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
