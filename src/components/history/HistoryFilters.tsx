"use client";

import React from "react";
import { Search, X, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface HistoryFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  gradeLevel: string;
  onGradeChange: (value: string) => void;
  totalCount: number;
  onClearFilters: () => void;
}

export function HistoryFilters({
  search,
  onSearchChange,
  gradeLevel,
  onGradeChange,
  totalCount,
  onClearFilters,
}: HistoryFiltersProps) {
  const hasActiveFilters = Boolean(search.trim() !== "" || gradeLevel !== "all");

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-content-muted pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search saved plans by topic..."
            className="pl-10 pr-9 h-11"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted hover:text-content-primary"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Clear search</span>
            </button>
          )}
        </div>

        {/* Grade Tier Selector */}
        <div className="w-full sm:w-56 shrink-0">
          <Select value={gradeLevel} onValueChange={onGradeChange}>
            <SelectTrigger className="h-11">
              <div className="flex items-center gap-2 truncate">
                <Filter className="h-4 w-4 text-content-muted shrink-0" />
                <SelectValue placeholder="All grades" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All grades</SelectItem>
              <SelectItem value="primary_1_3">Primary 1–3</SelectItem>
              <SelectItem value="primary_4_6">Primary 4–6</SelectItem>
              <SelectItem value="secondary_1_3">Junior Secondary 1–3 (JSS 1–3)</SelectItem>
              <SelectItem value="secondary_4_6">Senior Secondary 1–3 (SSS 1–3)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="md"
            onClick={onClearFilters}
            className="shrink-0 text-xs text-content-secondary hover:text-content-primary gap-1.5"
          >
            <X className="h-3.5 w-3.5" />
            <span>Reset</span>
          </Button>
        )}
      </div>

      {/* Result Counter & Active Filter Indicators */}
      <div className="flex items-center justify-between text-xs text-content-muted px-1">
        <span>
          Showing <span className="font-semibold text-content-primary">{totalCount}</span> {totalCount === 1 ? "lesson plan" : "lesson plans"}
        </span>
        {hasActiveFilters && (
          <span className="text-[11px] text-brand">
            Filters applied
          </span>
        )}
      </div>
    </div>
  );
}

