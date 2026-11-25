"use client";

import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected error occurred.",
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error("[PrepMate ErrorBoundary]", error, errorInfo);
  }

  handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-xl border border-border bg-surface p-8 text-center space-y-4 shadow-floating">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-status-danger-bg text-status-danger-text">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-heading font-bold text-content-primary">
                {this.props.fallbackTitle || "Something went wrong"}
              </h2>
              <p className="text-xs sm:text-sm text-content-secondary leading-relaxed font-mono bg-canvas p-3 rounded border border-border text-left overflow-auto max-h-40 break-words">
                {this.state.errorMessage}
              </p>
            </div>
            <Button
              variant="primary"
              size="md"
              onClick={this.handleReset}
              className="gap-1.5"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Try again</span>
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
