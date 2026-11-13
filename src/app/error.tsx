"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[PrepMate Route Error]", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-xl border border-border bg-surface p-8 text-center space-y-4 shadow-floating">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-status-danger-bg text-status-danger-text">
          <AlertCircle className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-heading font-bold text-content-primary">
            Something went wrong
          </h2>
          <p className="text-xs sm:text-sm text-content-secondary leading-relaxed">
            {error?.message || "An unexpected client error occurred."}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
          <Button
            variant="primary"
            size="md"
            onClick={() => reset()}
            className="w-full sm:w-auto gap-1.5"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Try again</span>
          </Button>
          <Link href="/" className="w-full sm:w-auto">
            <Button variant="secondary" size="md" className="w-full gap-1.5">
              <Home className="h-4 w-4" />
              <span>Go home</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

