"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { Camera, FileText, UploadCloud, X, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CameraTipModal } from "./CameraTipModal";
import { CameraCaptureModal } from "./CameraCaptureModal";
import { cn } from "@/lib/utils";

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_PDF_SIZE_BYTES = 15 * 1024 * 1024; // 15MB

const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/jpg",
];
const ACCEPTED_PDF_TYPES = ["application/pdf"];

interface FileUploadZoneProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  className?: string;
}

export const FileUploadZone = React.memo(function FileUploadZone({
  selectedFile,
  onFileSelect,
  className,
}: FileUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isValidatingImage, setIsValidatingImage] = useState(false);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [cameraCaptureOpen, setCameraCaptureOpen] = useState(false);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const acceptFilterRef = useRef<string>("image/*,application/pdf");

  // Create & revoke object URLs safely for image previews
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    try {
      const isImg =
        selectedFile &&
        (ACCEPTED_IMAGE_TYPES.includes(selectedFile.type) ||
          /\.(jpe?g|png|webp)$/i.test(selectedFile.name || ""));
      if (selectedFile && isImg) {
        const url = URL.createObjectURL(selectedFile);
        setImagePreviewUrl(url);
        cleanup = () => {
          URL.revokeObjectURL(url);
        };
      } else {
        setImagePreviewUrl(null);
      }
    } catch (err) {
      console.error("[FileUploadZone] Preview URL failed:", err);
      setImagePreviewUrl(null);
    }
    return cleanup;
  }, [selectedFile]);

  const validateAndSetFile = useCallback(
    (file: File) => {
      setErrorMessage(null);

      if (file.size === 0) {
        setErrorMessage(
          "This file appears to be empty (0 bytes). Please retake the photo or select another file."
        );
        return;
      }

      const lowerName = (file.name || "").toLowerCase();
      const isImage =
        ACCEPTED_IMAGE_TYPES.includes(file.type) ||
        /\.(jpe?g|png|webp)$/i.test(lowerName);
      const isPdf =
        ACCEPTED_PDF_TYPES.includes(file.type) || lowerName.endsWith(".pdf");

      if (!isImage && !isPdf) {
        setErrorMessage(
          "Unsupported format. Please upload a photo (JPEG, PNG, WebP) or a PDF document."
        );
        return;
      }

      if (isImage && file.size > MAX_IMAGE_SIZE_BYTES) {
        setErrorMessage("Image exceeds the maximum allowed size of 10MB.");
        return;
      }

      if (isPdf && file.size > MAX_PDF_SIZE_BYTES) {
        setErrorMessage("PDF document exceeds the maximum allowed size of 15MB.");
        return;
      }

      if (isImage && typeof window !== "undefined") {
        setIsValidatingImage(true);
        const checkUrl = URL.createObjectURL(file);
        const img = new window.Image();
        img.onload = () => {
          URL.revokeObjectURL(checkUrl);
          setIsValidatingImage(false);
          if (img.naturalWidth < 100 || img.naturalHeight < 100) {
            setErrorMessage(
              "Image resolution is too low to read text or diagrams clearly. Please capture a closer, sharper photo."
            );
            return;
          }
          onFileSelect(file);
        };
        img.onerror = () => {
          URL.revokeObjectURL(checkUrl);
          setIsValidatingImage(false);
          setErrorMessage(
            "Could not read this image file. It may be corrupted or in an unsupported format."
          );
        };
        img.src = checkUrl;
        return;
      }

      onFileSelect(file);
    },
    [onFileSelect]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    try {
      const files = e.dataTransfer?.files;
      if (files && files.length > 0) {
        const droppedFile = files[0];
        validateAndSetFile(droppedFile);
      }
    } catch (err) {
      console.error("[FileUploadZone] Drop failed:", err);
      setErrorMessage("Could not read dropped file. Please try again.");
    }
  };

  const triggerFileInput = (acceptType: string) => {
    try {
      acceptFilterRef.current = acceptType;
      if (fileInputRef.current) {
        fileInputRef.current.accept = acceptType;
        fileInputRef.current.value = "";
        fileInputRef.current.click();
      }
    } catch (err) {
      console.error("[FileUploadZone] Trigger file input failed:", err);
    }
  };

  const handlePhotoClick = () => {
    let isDismissed = false;
    try {
      isDismissed =
        localStorage.getItem("prepmate-camera-tip-dismissed") === "true";
    } catch {
      isDismissed = false;
    }
    if (isDismissed) {
      setCameraCaptureOpen(true);
    } else {
      setCameraModalOpen(true);
    }
  };

  const handleCameraModalConfirm = () => {
    setCameraCaptureOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const files = e.target?.files;
      if (files && files.length > 0) {
        const file = files[0];
        validateAndSetFile(file);
      }
    } catch (err) {
      console.error("[FileUploadZone] File selection failed:", err);
      setErrorMessage("Could not read selected file. Please try again.");
    }
  };

  const handleRemoveFile = () => {
    onFileSelect(null);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className={cn("space-y-3", className)}>
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Camera Guidance Modal */}
      <CameraTipModal
        open={cameraModalOpen}
        onOpenChange={setCameraModalOpen}
        onConfirm={handleCameraModalConfirm}
      />

      {/* Live Camera Capture Modal */}
      <CameraCaptureModal
        open={cameraCaptureOpen}
        onOpenChange={setCameraCaptureOpen}
        onCapture={validateAndSetFile}
        onFallbackToUpload={() => triggerFileInput("image/jpeg,image/png,image/webp")}
      />

      {/* Image Validation Loading State */}
      {isValidatingImage && (
        <div className="flex items-center gap-2 rounded-md bg-brand/5 border border-brand/20 p-3 text-xs text-brand animate-in fade-in duration-150">
          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
          <span>Checking image quality and readability...</span>
        </div>
      )}

      {/* Error Alert */}
      {errorMessage && (
        <div className="flex items-center gap-2 rounded-md bg-status-danger-bg border border-status-danger-border p-3 text-xs text-status-danger-text animate-in fade-in duration-150">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Active File Preview Card */}
      {selectedFile ? (
        <div className="relative flex items-center justify-between rounded-xl border border-brand/40 bg-surface p-4 shadow-sm">
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Thumbnail or File Icon */}
            {imagePreviewUrl ? (
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md border border-border bg-canvas">
                <Image
                  src={imagePreviewUrl}
                  alt={selectedFile.name}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-border bg-canvas text-brand">
                <FileText className="h-7 w-7" />
              </div>
            )}

            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <Badge
                  variant={selectedFile.type.includes("pdf") ? "info" : "brand"}
                  className="text-[10px] h-4.5 px-1.5"
                >
                  {selectedFile.type.includes("pdf") ? "PDF" : "PHOTO OCR"}
                </Badge>
                <span className="text-xs text-content-muted">
                  {formatFileSize(selectedFile.size)}
                </span>
              </div>
              <p className="text-sm font-semibold text-content-primary truncate max-w-xs sm:max-w-md">
                {selectedFile.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRemoveFile}
            className="flex h-9 w-9 items-center justify-center rounded-md text-content-muted hover:text-status-danger-text hover:bg-status-danger-bg transition-colors"
            title="Remove uploaded file"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      ) : (
        /* Empty Drag and Drop Surface */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 sm:p-8 text-center transition-all duration-150 cursor-pointer",
            isDragging
              ? "border-brand bg-brand/5 shadow-inner scale-[0.99]"
              : "border-border bg-surface hover:border-brand/40 hover:bg-surface-hover/50"
          )}
          onClick={() => triggerFileInput("image/*,application/pdf")}
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brand">
            <UploadCloud className="h-6 w-6" />
          </div>

          <div className="space-y-1 max-w-sm">
            <p className="text-sm font-heading font-semibold text-content-primary">
              Drop your textbook page or syllabus here
            </p>
            <p className="text-xs text-content-secondary leading-relaxed">
              Drag &amp; drop photos up to 10MB or PDF documents up to 15MB
            </p>
          </div>

          {/* Quick Upload Buttons */}
          <div
            className="mt-5 flex flex-wrap items-center justify-center gap-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handlePhotoClick}
              className="gap-1.5 text-xs font-medium"
            >
              <Camera className="h-4 w-4 text-brand" />
              <span>Take / Upload Photo</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => triggerFileInput("application/pdf")}
              className="gap-1.5 text-xs font-medium"
            >
              <FileText className="h-4 w-4 text-accent-secondary" />
              <span>Upload PDF</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
});
