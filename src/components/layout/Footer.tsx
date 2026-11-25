import React from "react";
import Link from "next/link";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface text-content-secondary py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div
                className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md border border-border bg-canvas p-1"
                style={{ width: 36, height: 36, minWidth: 36, minHeight: 36 }}
              >
                <Image
                  src="/logo.png"
                  alt="PrepMate Logo"
                  width={36}
                  height={36}
                  className="h-full w-full object-contain p-0.5"
                />
              </div>
              <span className="font-heading text-xl font-bold tracking-tight text-content-primary">
                PrepMate
              </span>
            </Link>
            <p className="text-sm text-content-secondary max-w-sm leading-relaxed">
              PrepMate generates grade-aligned lesson plans, summaries, exercises, and assignments from textbook photos, PDFs, or teacher notes.
            </p>
          </div>

          {/* Product Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-content-primary">
              Product
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#features" className="hover:text-content-primary transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#workflow" className="hover:text-content-primary transition-colors">
                  How it works
                </a>
              </li>
              <li>
                <a href="#modules" className="hover:text-content-primary transition-colors">
                  Modules
                </a>
              </li>
              <li>
                <a href="#grade-tiers" className="hover:text-content-primary transition-colors">
                  Grade levels
                </a>
              </li>
            </ul>
          </div>

          {/* Account & Access */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-content-primary">
              Account
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/login" className="hover:text-content-primary transition-colors">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-content-primary transition-colors">
                  Create account
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-content-primary transition-colors">
                  Generator dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-content-muted">
          <p>© {new Date().getFullYear()} PrepMate. Built for teachers.</p>
          <div className="flex items-center gap-6">
            <span>WCAG 2.1 AA compliant</span>
            <span>No student PII retained</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

