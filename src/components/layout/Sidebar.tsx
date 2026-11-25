"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface SidebarProps {
  className?: string;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function Sidebar({
  className,
  isCollapsed: controlledCollapsed,
  onToggleCollapse,
}: SidebarProps) {
  const pathname = usePathname();
  const { user, profile, signOut } = useAuth();
  const [internalCollapsed, setInternalCollapsed] = useState(false);

  // Load persisted collapse state on mount
  useEffect(() => {
    const saved = localStorage.getItem("prepmate-sidebar-collapsed");
    if (saved !== null) {
      setInternalCollapsed(saved === "true");
    }
  }, []);

  const isCollapsed =
    controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed;

  const handleToggle = () => {
    if (onToggleCollapse) {
      onToggleCollapse();
    } else {
      const next = !internalCollapsed;
      setInternalCollapsed(next);
      localStorage.setItem("prepmate-sidebar-collapsed", String(next));
    }
  };

  const navItems = [
    {
      label: "Generator",
      href: "/dashboard",
      icon: undefined,
      active: pathname === "/dashboard",
    },
    {
      label: "Saved plans",
      href: "/history",
      icon: BookOpen,
      active: pathname === "/history",
    },
  ];

  const teacherName =
    profile?.full_name || user?.email?.split("@")[0] || (user ? "Educator" : "Guest");
  const userInitials = user ? teacherName.substring(0, 2).toUpperCase() : "";

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col border-r border-border bg-surface transition-all duration-200 select-none z-30 shrink-0",
        isCollapsed ? "w-[72px]" : "w-[260px]",
        className
      )}
    >
      {/* Brand Header */}
      <div
        className={cn(
          "flex h-16 items-center border-b border-border px-4",
          isCollapsed ? "justify-center" : "justify-between"
        )}
      >
        <Link
          href="/dashboard"
          className={cn(
            "flex items-center gap-2.5 overflow-hidden",
            isCollapsed && "justify-center"
          )}
        >
          <div
            className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md border border-border bg-canvas p-1 shadow-sm"
            style={{ width: 36, height: 36, minWidth: 36, minHeight: 36, maxWidth: 36, maxHeight: 36 }}
          >
            <Image
              src="/logo.png"
              alt="PrepMate Logo"
              width={36}
              height={36}
              style={{ width: "100%", height: "100%", maxWidth: 36, maxHeight: 36, objectFit: "contain" }}
              className="h-full w-full object-contain p-0.5"
            />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col truncate">
              <span className="font-heading text-lg font-bold tracking-tight text-content-primary">
                PrepMate
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-content-muted -mt-1">
                Workspace
              </span>
            </div>
          )}
        </Link>

        {!isCollapsed && (
          <button
            type="button"
            onClick={handleToggle}
            className="flex h-8 w-8 items-center justify-center rounded-md text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors"
            title="Collapse sidebar"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Main Navigation Links */}
      <nav className="flex-1 space-y-1.5 p-3 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={isCollapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-150",
                item.active
                  ? "bg-surface-hover text-brand font-semibold border-l-4 border-brand"
                  : "text-content-secondary hover:bg-surface-hover hover:text-content-primary",
                isCollapsed && "justify-center px-0 border-l-0"
              )}
            >
              {Icon ? (
                <Icon
                  className={cn(
                    "h-5 w-5 shrink-0",
                    item.active ? "text-brand" : "text-content-secondary"
                  )}
                />
              ) : isCollapsed ? (
                <span
                  className={cn(
                    "h-5 w-5 flex items-center justify-center font-bold text-xs select-none",
                    item.active ? "text-brand" : "text-content-secondary"
                  )}
                >
                  {item.label.charAt(0)}
                </span>
              ) : null}
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer / User Account & Controls */}
      <div className="border-t border-border p-3 space-y-2">
        {isCollapsed && (
          <button
            type="button"
            onClick={handleToggle}
            className="flex h-9 w-full items-center justify-center rounded-md text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors"
            title="Expand sidebar"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}

        {/* User Account Relocated Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            {isCollapsed ? (
              <button
                type="button"
                className="flex h-9 w-9 mx-auto items-center justify-center rounded-full bg-brand/10 text-brand font-semibold text-xs border border-brand/20 hover:ring-2 hover:ring-border-focus focus:outline-none transition-all cursor-pointer"
                aria-label="User account menu"
                title={teacherName}
              >
                {userInitials || <User className="h-4 w-4" />}
              </button>
            ) : (
              <button
                type="button"
                className="w-full flex items-center gap-2.5 rounded-md p-2 bg-canvas/70 border border-border/80 hover:bg-surface-hover hover:border-border text-left transition-colors focus:outline-none focus:ring-2 focus:ring-border-focus cursor-pointer group"
                aria-label="User account menu"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand font-semibold text-xs border border-brand/20 group-hover:ring-1 group-hover:ring-brand/40">
                  {userInitials || <User className="h-4 w-4" />}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-content-primary truncate">
                    {teacherName}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Badge variant="brand" className="text-[9px] h-4 px-1 py-0 capitalize">
                      {profile?.tier || "free"}
                    </Badge>
                  </div>
                </div>
              </button>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={isCollapsed ? "right" : "top"}
            align={isCollapsed ? "end" : "start"}
            className="w-56 mb-2"
          >
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-semibold text-content-primary leading-none truncate">
                  {teacherName}
                </p>
                <p className="text-xs text-content-secondary leading-none truncate">
                  {user?.email || "teacher@prepmate.app"}
                </p>
                <div className="pt-1">
                  <Badge variant="brand" className="text-[9px] h-4 px-1.5 py-0 capitalize">
                    {profile?.tier || "free"}
                  </Badge>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault();
                signOut();
              }}
              onClick={() => signOut()}
              className="text-status-danger-text focus:text-status-danger-text focus:bg-status-danger-bg flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}

