"use client";

import React, { useState } from "react";
import { Copy, Check, Edit3, Save, X, LucideIcon, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/useToast";
import { VisualIllustration } from "./VisualIllustration";
import { CapturedVisualCard } from "./CapturedVisualCard";
import { cn } from "@/lib/utils";

interface ModuleCardProps {
  title: string;
  badge: string;
  content: string;
  icon: LucideIcon;
  badgeVariant?: "brand" | "neutral" | "success" | "warning" | "info";
  capturedImageUrl?: string | null;
  originalImageUrl?: string | null;
  imageCleanupApplied?: boolean;
  capturedImageCaption?: string;
  onSaveContent: (newContent: string) => Promise<void>;
  className?: string;
}

export function ModuleCard({
  title,
  badge,
  content,
  icon: Icon,
  badgeVariant = "brand",
  capturedImageUrl,
  originalImageUrl,
  imageCleanupApplied = true,
  capturedImageCaption,
  onSaveContent,
  className,
}: ModuleCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(content);
  const [isCopied, setIsCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const toast = useToast();

  // Synchronize when outer content changes
  React.useEffect(() => {
    setEditedText(content);
  }, [content]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(editedText);
      setIsCopied(true);
      toast.success("Copied", `${title} copied to clipboard.`);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.warn("Failed to copy text:", err);
      toast.error("Copy failed", "Unable to access clipboard.");
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSaveContent(editedText);
      setIsEditing(false);
      toast.success("Changes saved", `${title} updated.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not sync updates to database.";
      toast.error("Save failed", msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditedText(content);
    setIsEditing(false);
  };

  // Render markdown text lines and visual SVG blocks into readable typography
  const renderFormattedContent = (raw: string) => {
    const safeRaw = typeof raw === "string" ? raw : "";
    const blocks: Array<{ type: "text"; content: string } | { type: "svg"; content: string; caption?: string }> = [];
    const svgFenceRegex = /(?:```(?:svg|xml|html)?\s*)?(<svg[\s\S]*?<\/svg>)(?:\s*```)?/gi;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = svgFenceRegex.exec(safeRaw)) !== null) {
      if (match.index > lastIndex) {
        blocks.push({ type: "text", content: safeRaw.slice(lastIndex, match.index) });
      }
      blocks.push({ type: "svg", content: match[1], caption: `${title} Visual Aid` });
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < safeRaw.length) {
      blocks.push({ type: "text", content: safeRaw.slice(lastIndex) });
    }

    return blocks.map((block, bIdx) => {
      if (block.type === "svg") {
        return <VisualIllustration key={`svg-${bIdx}`} svgCode={block.content} caption={block.caption} />;
      }

      const lines = block.content.split("\n");
      return lines.map((line, idx) => {
        const key = `${bIdx}-${idx}`;
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={key} className="h-2" />;
        }

        // Standard Markdown image ![alt](url)
        const imgMatch = trimmed.match(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/);
        if (imgMatch) {
          return <SafeMarkdownImage key={key} alt={imgMatch[1]} src={imgMatch[2]} />;
        }

        // H3 heading
        if (trimmed.startsWith("### ")) {
          return (
            <h4
              key={key}
              className="text-sm font-heading font-bold text-content-primary mt-3 mb-1"
            >
              {trimmed.replace(/^###\s+/, "")}
            </h4>
          );
        }

        // H2 heading
        if (trimmed.startsWith("## ")) {
          return (
            <h3
              key={key}
              className="text-base font-heading font-bold text-content-primary mt-4 mb-1 border-b border-border/60 pb-1"
            >
              {trimmed.replace(/^##\s+/, "")}
            </h3>
          );
        }

        // Bullet points
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.startsWith("• ")) {
          const text = trimmed.replace(/^[-*•]\s+/, "");
          return (
            <li key={key} className="flex items-start gap-2 ml-2 my-1 text-xs sm:text-sm text-content-secondary leading-relaxed">
              <span className="text-brand font-bold select-none shrink-0">•</span>
              <span className="min-w-0 break-words">{renderInlineBold(text)}</span>
            </li>
          );
        }

        // Numbered lists (e.g. "1. ", "2. ")
        if (/^\d+\.\s+/.test(trimmed)) {
          const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
          if (numMatch) {
            return (
              <div key={key} className="flex items-start gap-2 ml-2 my-1 text-xs sm:text-sm text-content-secondary leading-relaxed">
                <span className="font-mono font-semibold text-content-primary text-xs shrink-0 select-none">
                  {numMatch[1]}
                </span>
                <span className="min-w-0 break-words">{renderInlineBold(numMatch[2])}</span>
              </div>
            );
          }
        }

        // Default paragraph
        return (
          <p
            key={key}
            className="text-xs sm:text-sm text-content-secondary leading-relaxed my-1.5 break-words"
          >
            {renderInlineBold(line)}
          </p>
        );
      });
    });
  };

  // Helper to parse **bold** and *italic* tokens
  const renderInlineBold = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-semibold text-content-primary">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("*") && part.endsWith("*")) {
        return (
          <em key={i} className="italic text-content-secondary">
            {part.slice(1, -1)}
          </em>
        );
      }
      return part;
    });
  };

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-surface p-5 sm:p-6 shadow-floating transition-all duration-150 flex flex-col justify-between space-y-4",
        isEditing && "ring-1 ring-brand border-brand",
        className
      )}
    >
      {/* Card Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-md bg-brand/10 text-brand flex items-center justify-center shrink-0">
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-heading font-bold text-content-primary">
              {title}
            </h3>
            <Badge variant={badgeVariant} className="text-[10px] h-4 px-1.5 py-0 mt-0.5">
              {badge}
            </Badge>
          </div>
        </div>

        {/* Card Actions */}
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          {!isEditing ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="h-8 px-2.5 text-xs gap-1.5 text-content-secondary hover:text-content-primary"
                title="Copy section to clipboard"
              >
                {isCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-status-success-text" />
                    <span className="text-status-success-text font-semibold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="h-8 px-2.5 text-xs gap-1.5 text-content-secondary hover:text-content-primary"
                title="Edit section text"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleCancel}
                className="h-8 px-2.5 text-xs gap-1"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSave}
                isLoading={isSaving}
                className="h-8 px-3 text-xs gap-1 shadow-sm"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save</span>
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Card Content Area */}
      <div className="flex-1">
        {isEditing ? (
          <div className="space-y-2">
            <Textarea
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              className="min-h-[220px] text-xs sm:text-sm font-normal leading-relaxed"
              placeholder="Edit lesson content..."
            />
            <p className="text-[11px] text-content-muted">
              Supports standard formatting: **bold**, ### headings, and bullet points.
            </p>
          </div>
        ) : (
          <div className="prose-readable text-content-secondary max-h-[520px] overflow-y-auto pr-1">
            {capturedImageUrl && (
              <CapturedVisualCard
                src={capturedImageUrl}
                originalSrc={originalImageUrl}
                cleanupApplied={imageCleanupApplied}
                caption={capturedImageCaption || "Captured Source Visual"}
                compact
              />
            )}
            {renderFormattedContent(editedText)}
          </div>
        )}
      </div>
    </div>
  );
}

function SafeMarkdownImage({ src, alt }: { src: string; alt: string }) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  if (status === "error") {
    return (
      <div className="my-3 flex items-center gap-2.5 rounded-lg border border-border bg-canvas p-3 text-xs text-content-muted">
        <ImageOff className="h-4 w-4 shrink-0" />
        <span>{alt ? `Visual unavailable: ${alt}` : "Visual illustration failed to load."}</span>
      </div>
    );
  }

  return (
    <figure className="my-3 overflow-hidden rounded-lg border border-border bg-canvas">
      {status === "loading" && (
        <div className="h-40 w-full animate-pulse bg-surface-hover" />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt || "Lesson illustration"}
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
        className={cn(
          "w-full max-h-[320px] object-contain",
          status === "loading" && "hidden"
        )}
      />
      {alt && status === "loaded" && (
        <figcaption className="border-t border-border px-3 py-1.5 text-[11px] text-content-muted">
          {alt}
        </figcaption>
      )}
    </figure>
  );
}

