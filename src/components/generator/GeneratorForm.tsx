"use client";

import React, { useState, useCallback } from "react";
import type { GradeLevel, InputType } from "@/types";
import { FileUploadZone } from "./FileUploadZone";
import { GradeSelector } from "./GradeSelector";
import { PromptInput } from "./PromptInput";
import { SubjectInput } from "./SubjectInput";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export interface GeneratorFormPayload {
  file: File | null;
  gradeLevel: GradeLevel;
  subject: string;
  customContext: string;
  inputType: InputType;
}

interface GeneratorFormProps {
  onSubmit: (payload: GeneratorFormPayload) => Promise<void> | void;
  isLoading?: boolean;
}

export function GeneratorForm({ onSubmit, isLoading = false }: GeneratorFormProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>("primary_4_6");
  const [subject, setSubject] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    try {
      return localStorage.getItem("prepmate-last-subject") || "";
    } catch {
      return "";
    }
  });
  const [customContext, setCustomContext] = useState<string>("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleFileSelect = useCallback((file: File | null) => {
    setSelectedFile(file);
    setValidationError(null);
  }, []);

  const handlePromptChange = useCallback((val: string) => {
    setCustomContext(val);
    setValidationError(null);
  }, []);

  const handleGradeChange = useCallback((val: GradeLevel) => {
    setGradeLevel(val);
  }, []);

  const handleSubjectChange = useCallback((val: string) => {
    setSubject(val);
    try {
      if (val.trim()) {
        localStorage.setItem("prepmate-last-subject", val.trim());
      } else {
        localStorage.removeItem("prepmate-last-subject");
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    try {
      // Validation: Require either a file OR at least 5 characters of topic context
      const trimmedContext = (customContext ?? "").trim();
      const hasFile = Boolean(selectedFile);
      const hasText = trimmedContext.length >= 5;

      if (!hasFile && !hasText) {
        setValidationError(
          "Please provide an input source: upload a textbook photo/PDF or enter your topic notes above."
        );
        return;
      }

      // Determine input_type enum
      let inputType: InputType = "text";
      if (selectedFile) {
        if ((selectedFile.type ?? "").includes("pdf")) {
          inputType = "pdf";
        } else {
          inputType = "image";
        }
      }

      const payload: GeneratorFormPayload = {
        file: selectedFile,
        gradeLevel,
        subject: subject.trim(),
        customContext: trimmedContext,
        inputType,
      };

      await onSubmit(payload);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to submit lesson generation request. Please try again.";
      setValidationError(msg);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Step 1: Subject (Always visible before capture or typing) */}
      <div className="space-y-4">
        <div className="border-b border-border pb-2">
          <h3 className="text-sm font-semibold text-content-primary">
            1. Subject
          </h3>
          <p className="text-xs text-content-secondary mt-0.5">
            Select or enter your subject before scanning a page or typing notes.
          </p>
        </div>

        <SubjectInput
          value={subject}
          onChange={handleSubjectChange}
        />
      </div>

      {/* Step 2: Source Material Input */}
      <div className="space-y-4 pt-2">
        <div className="border-b border-border pb-2">
          <h3 className="text-sm font-semibold text-content-primary">
            2. Source material
          </h3>
          <p className="text-xs text-content-secondary mt-0.5">
            Upload a textbook photo, syllabus PDF, or enter topic notes.
          </p>
        </div>

        <FileUploadZone
          selectedFile={selectedFile}
          onFileSelect={handleFileSelect}
        />

        <div className="pt-2">
          <PromptInput
            value={customContext}
            onChange={handlePromptChange}
          />
        </div>
      </div>

      {/* Step 3: Target Grade Level */}
      <div className="space-y-4 pt-2">
        <div className="border-b border-border pb-2">
          <h3 className="text-sm font-semibold text-content-primary">
            3. Grade level
          </h3>
          <p className="text-xs text-content-secondary mt-0.5">
            Select a tier to tune vocabulary, depth, and exercise difficulty.
          </p>
        </div>

        <GradeSelector
          value={gradeLevel}
          onChange={handleGradeChange}
        />
      </div>

      {/* Validation Alert */}
      {validationError && (
        <div className="rounded-md bg-status-danger-bg border border-status-danger-border p-3 flex items-start gap-2.5 text-xs text-status-danger-text animate-in fade-in duration-150">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Submit Action */}
      <div className="pt-2 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-xs text-content-muted">
          <span>Outputs a lesson note, summary, class exercises, and an assignment.</span>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isLoading}
          className="w-full sm:w-auto shadow-sm px-7 font-semibold"
        >
          Generate lesson plan
        </Button>
      </div>
    </form>
  );
}

