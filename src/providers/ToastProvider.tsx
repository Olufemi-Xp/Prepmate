"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
}

interface ToastContextValue {
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, "id">) => string;
  removeToast: (id: string) => void;
  success: (title: string, description?: string) => string;
  error: (title: string, description?: string) => string;
  warning: (title: string, description?: string) => string;
  info: (title: string, description?: string) => string;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ type, title, description, duration = 4000 }: Omit<ToastItem, "id">) => {
      const id = Math.random().toString(36).substring(2, 9);
      const newToast: ToastItem = { id, type, title, description, duration };

      setToasts((prev) => [...prev, newToast]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }

      return id;
    },
    [removeToast]
  );

  const success = useCallback(
    (title: string, description?: string) => addToast({ type: "success", title, description }),
    [addToast]
  );

  const error = useCallback(
    (title: string, description?: string) => addToast({ type: "error", title, description, duration: 6000 }),
    [addToast]
  );

  const warning = useCallback(
    (title: string, description?: string) => addToast({ type: "warning", title, description, duration: 5000 }),
    [addToast]
  );

  const info = useCallback(
    (title: string, description?: string) => addToast({ type: "info", title, description }),
    [addToast]
  );

  return (
    <ToastContext.Provider
      value={{ toasts, addToast, removeToast, success, error, warning, info }}
    >
      {children}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const isError = toast.type === "error";
        const isWarning = toast.type === "warning";
        const isSuccess = toast.type === "success";

        return (
          <div
            key={toast.id}
            role={isError ? "alert" : "status"}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-floating backdrop-blur-md transition-all duration-300 animate-in slide-in-from-bottom-3",
              isSuccess && "border-emerald-200 bg-surface/95 dark:border-emerald-900/60 text-content-primary",
              isError && "border-rose-200 bg-surface/95 dark:border-rose-900/60 text-content-primary",
              isWarning && "border-amber-200 bg-surface/95 dark:border-amber-900/60 text-content-primary",
              toast.type === "info" && "border-brand/30 bg-surface/95 text-content-primary"
            )}
          >
            {/* Icon */}
            <div className="shrink-0 mt-0.5">
              {isSuccess && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
              {isError && <AlertCircle className="h-5 w-5 text-rose-500" />}
              {isWarning && <AlertTriangle className="h-5 w-5 text-amber-500" />}
              {toast.type === "info" && <Info className="h-5 w-5 text-brand" />}
            </div>

            {/* Content */}
            <div className="flex-1 space-y-0.5 min-w-0">
              <p className="text-sm font-semibold text-content-primary truncate">
                {toast.title}
              </p>
              {toast.description && (
                <p className="text-xs text-content-secondary leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>

            {/* Close button */}
            <button
              onClick={() => onDismiss(toast.id)}
              className="shrink-0 p-1 rounded-sm text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

