"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Menu,
  X,
  Sparkles,
  BookOpen,
  LogOut,
  User,
  Plus,
} from "lucide-react";

export function AppHeader() {
  const pathname = usePathname();
  const { user, profile, signOut } = useAuth();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const teacherName =
    profile?.full_name || user?.email?.split("@")[0] || (user ? "Educator" : "Guest");
  const userInitials = user ? teacherName.substring(0, 2).toUpperCase() : "";

  // Determine active page title
  const getPageTitle = () => {
    if (pathname === "/history") return "Saved plans";
    if (pathname === "/dashboard") return "Generator";
    return "Workspace";
  };

  const navLinks = [
    {
      label: "Generator",
      href: "/dashboard",
      icon: Sparkles,
      active: pathname === "/dashboard",
    },
    {
      label: "Saved plans",
      href: "/history",
      icon: BookOpen,
      active: pathname === "/history",
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-surface/80 backdrop-blur-md px-4 sm:px-6 transition-colors duration-150">
        {/* Left Section: Mobile Toggle & Page Title */}
        <div className="flex items-center gap-3">
          {/* Mobile Menu Hamburger */}
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-content-secondary hover:text-content-primary hover:bg-surface-hover"
            aria-label="Open mobile navigation"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Mobile Logo (Visible on mobile only) */}
          <Link href="/dashboard" className="flex md:hidden items-center gap-2">
            <div className="relative h-8 w-8 overflow-hidden rounded-md border border-border bg-canvas p-1">
              <Image
                src="/logo.png"
                alt="PrepMate Logo"
                fill
                className="object-contain p-0.5"
              />
            </div>
          </Link>

          {/* Active Breadcrumb / Title */}
          <div className="hidden sm:flex items-center gap-2 text-sm">
            <span className="text-content-muted">Workspace</span>
            <span className="text-border">/</span>
            <span className="font-heading font-semibold text-content-primary">
              {getPageTitle()}
            </span>
          </div>
        </div>

        {/* Right Section: Actions & Profile */}
        <div className="flex items-center gap-3">
          {/* Quick Action Button */}
          {pathname === "/history" && (
            <Link href="/dashboard">
              <Button size="sm" variant="primary" className="gap-1.5 shadow-sm">
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New plan</span>
              </Button>
            </Link>
          )}

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* User Account Dropdown Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-brand font-semibold text-xs border border-brand/20 hover:ring-2 hover:ring-border-focus focus:outline-none transition-all"
                aria-label="User account menu"
              >
                {userInitials || <User className="h-4 w-4" />}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-semibold text-content-primary leading-none truncate">
                    {teacherName}
                  </p>
                  <p className="text-xs text-content-secondary leading-none truncate">
                    {user?.email}
                  </p>
                  <div className="pt-1">
                    <Badge variant="brand" className="text-[9px] h-4 px-1.5 py-0 capitalize">
                      {profile?.tier || "free"}
                    </Badge>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard" className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-brand" />
                  <span>Generator</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/history" className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-brand" />
                  <span>Saved plans</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => signOut()}
                className="text-status-danger-text focus:text-status-danger-text focus:bg-status-danger-bg flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Mobile Off-Canvas Drawer Backdrop & Panel */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-overlay backdrop-blur-sm transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative flex w-full max-w-xs flex-1 flex-col bg-surface border-r border-border p-4 shadow-xl z-10 animate-in slide-in-from-left duration-200">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <Link
                href="/dashboard"
                onClick={() => setMobileDrawerOpen(false)}
                className="flex items-center gap-2.5"
              >
                <div className="relative h-9 w-9 overflow-hidden rounded-md border border-border bg-canvas p-1 shadow-sm">
                  <Image
                    src="/logo.png"
                    alt="PrepMate Logo"
                    fill
                    className="object-contain p-0.5"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="font-heading text-lg font-bold tracking-tight text-content-primary">
                    PrepMate
                  </span>
                  <span className="text-[10px] font-medium uppercase tracking-wider text-content-muted -mt-1">
                    Teacher Workspace
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-content-muted hover:text-content-primary hover:bg-surface-hover"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Nav Items */}
            <nav className="flex-1 space-y-1.5 py-4">
              {navLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileDrawerOpen(false)}
                    className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                      item.active
                        ? "bg-surface-hover text-brand font-semibold border-l-4 border-brand"
                        : "text-content-secondary hover:bg-surface-hover hover:text-content-primary"
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 shrink-0 ${
                        item.active ? "text-brand" : "text-content-secondary"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Bottom User Area */}
            <div className="border-t border-border pt-4 space-y-3">
              <div className="flex items-center gap-2.5 p-2 rounded-md bg-canvas">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand font-semibold text-xs border border-brand/20">
                  {userInitials || <User className="h-4 w-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-content-primary truncate">
                    {teacherName}
                  </p>
                  <p className="text-[11px] text-content-muted truncate">
                    {user?.email}
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  signOut();
                }}
                className="w-full justify-center gap-2 text-status-danger-text hover:bg-status-danger-bg hover:border-status-danger-border"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

