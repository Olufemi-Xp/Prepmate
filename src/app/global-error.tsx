"use client";

import React from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-canvas text-content-primary flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-xl border border-border bg-surface p-8 text-center space-y-4 shadow-floating">
          <h2 className="text-xl font-bold">Application error</h2>
          <p className="text-sm text-content-secondary">
            {error?.message || "A critical error occurred while loading the application."}
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Reload page
          </button>
        </div>
      </body>
    </html>
  );
}

