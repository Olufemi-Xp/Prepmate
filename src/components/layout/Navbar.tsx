"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button } from "@/components/ui/button";
import { Menu, X, ArrowRight } from "lucide-react";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-canvas/80 backdrop-blur-md transition-colors duration-150">
      <div className="max-w-7xl mx-auto flex h-18 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo & Title */}
        <Link href="/" className="flex items-center gap-3 group">
          <div
            className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-border bg-surface p-1 shadow-sm transition-transform duration-150 group-hover:scale-105"
            style={{ width: 40, height: 40, minWidth: 40, minHeight: 40, maxWidth: 40, maxHeight: 40 }}
          >
            <Image
              src="/logo.png"
              alt="PrepMate Logo"
              width={40}
              height={40}
              style={{ width: "100%", height: "100%", maxWidth: 40, maxHeight: 40, objectFit: "contain" }}
              className="h-full w-full object-contain p-0.5"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="font-heading text-xl font-bold tracking-tight text-content-primary">
              PrepMate
            </span>
            <span className="text-[11px] text-content-muted font-normal -mt-0.5">
              Lesson planner
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-content-secondary">
          <a
            href="#features"
            className="hover:text-content-primary transition-colors"
          >
            Features
          </a>
          <a
            href="#workflow"
            className="hover:text-content-primary transition-colors"
          >
            How it works
          </a>
          <a
            href="#modules"
            className="hover:text-content-primary transition-colors"
          >
            Modules
          </a>
          <a
            href="#grade-tiers"
            className="hover:text-content-primary transition-colors"
          >
            Grade levels
          </a>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Sign in
            </Button>
          </Link>
          <Link href="/signup">
            <Button variant="primary" size="sm" className="shadow-sm font-medium">
              Get started
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex items-center justify-center h-10 w-10 rounded-md border border-border bg-surface text-content-secondary hover:text-content-primary focus:outline-none focus:ring-2 focus:ring-border-focus"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-surface px-4 py-5 shadow-lg space-y-4">
          <nav className="flex flex-col space-y-3 text-sm font-medium text-content-secondary">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-1.5 rounded-md hover:bg-surface-hover hover:text-content-primary"
            >
              Features
            </a>
            <a
              href="#workflow"
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-1.5 rounded-md hover:bg-surface-hover hover:text-content-primary"
            >
              How it works
            </a>
            <a
              href="#modules"
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-1.5 rounded-md hover:bg-surface-hover hover:text-content-primary"
            >
              Modules
            </a>
            <a
              href="#grade-tiers"
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-1.5 rounded-md hover:bg-surface-hover hover:text-content-primary"
            >
              Grade levels
            </a>
          </nav>

          <div className="pt-3 border-t border-border flex flex-col gap-2">
            <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="outline" size="md" className="w-full justify-center">
                Sign in
              </Button>
            </Link>
            <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="primary" size="md" className="w-full justify-center">
                Get started free
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

