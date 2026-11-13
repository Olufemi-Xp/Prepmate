"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Camera, Sun, Smartphone, Check, Sparkles } from "lucide-react";

interface CameraTipModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function CameraTipModal({
  open,
  onOpenChange,
  onConfirm,
}: CameraTipModalProps) {
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const handleConfirm = () => {
    if (dontShowAgain) {
      localStorage.setItem("prepmate-camera-tip-dismissed", "true");
    }
    onOpenChange(false);
    onConfirm();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md sm:max-w-lg">
        <DialogHeader className="text-left space-y-2">
          <div className="flex items-center gap-2 text-brand">
            <div className="h-9 w-9 rounded-md bg-brand/10 flex items-center justify-center">
              <Camera className="h-5 w-5 text-brand" />
            </div>
            <DialogTitle>Camera tips</DialogTitle>
          </div>
          <DialogDescription>
            For clean text extraction from physical textbooks or notes, follow these guidelines:
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="flex items-start gap-3 rounded-lg border border-border bg-canvas p-3">
            <div className="h-8 w-8 rounded-md bg-surface border border-border flex items-center justify-center text-brand shrink-0">
              <Smartphone className="h-4 w-4" />
            </div>
            <div className="text-xs space-y-0.5">
              <p className="font-semibold text-content-primary">Wipe the camera lens</p>
              <p className="text-content-secondary leading-relaxed">
                Fingerprint smudges create blur that makes small printed text harder to extract.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-lg border border-border bg-canvas p-3">
            <div className="h-8 w-8 rounded-md bg-surface border border-border flex items-center justify-center text-accent-secondary shrink-0">
              <Sun className="h-4 w-4" />
            </div>
            <div className="text-xs space-y-0.5">
              <p className="font-semibold text-content-primary">Use even lighting</p>
              <p className="text-content-secondary leading-relaxed">
                Turn on room lights or face a window. Avoid camera flash over glossy paper.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-lg border border-border bg-canvas p-3">
            <div className="h-8 w-8 rounded-md bg-surface border border-border flex items-center justify-center text-status-success-text shrink-0">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="text-xs space-y-0.5">
              <p className="font-semibold text-content-primary">Hold the phone flat</p>
              <p className="text-content-secondary leading-relaxed">
                Hold the camera directly above the page to avoid angled distortion.
              </p>
            </div>
          </div>
        </div>

        {/* Don't show again toggle */}
        <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-content-secondary hover:text-content-primary pt-1">
          <input
            type="checkbox"
            checked={dontShowAgain}
            onChange={(e) => setDontShowAgain(e.target.checked)}
            className="h-4 w-4 rounded border-border text-brand focus:ring-border-focus"
          />
          <span>Do not show this again</span>
        </label>

        <DialogFooter className="pt-2">
          <Button
            variant="secondary"
            size="md"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={handleConfirm}
            className="gap-1.5"
          >
            <Check className="h-4 w-4" />
            Continue to upload
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

