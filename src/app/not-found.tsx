import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileQuestion, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-xl border border-border bg-surface p-8 text-center space-y-4 shadow-floating">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-hover text-brand">
          <FileQuestion className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-heading font-bold text-content-primary">
            Page not found
          </h2>
          <p className="text-xs sm:text-sm text-content-secondary leading-relaxed">
            The page you are looking for does not exist or has been moved.
          </p>
        </div>
        <div className="pt-2">
          <Link href="/">
            <Button variant="primary" size="md" className="gap-1.5">
              <Home className="h-4 w-4" />
              <span>Back to home</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
