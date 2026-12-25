"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Camera, RotateCcw, Check, AlertCircle, Upload, Loader2 } from "lucide-react";

interface CameraCaptureModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCapture: (file: File) => void;
  onFallbackToUpload: () => void;
}

export function CameraCaptureModal({
  open,
  onOpenChange,
  onCapture,
  onFallbackToUpload,
}: CameraCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isStarting, setIsStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setIsStarting(true);
    try {
      if (!navigator?.mediaDevices?.getUserMedia) {
        setCameraError(
          "Live camera capture is not supported in this browser. You can still upload a photo file."
        );
        setIsStarting(false);
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    } catch (err) {
      const msg =
        err instanceof Error && err.name === "NotAllowedError"
          ? "Camera permission was denied. Allow camera access or upload a photo file instead."
          : "Could not access device camera. You can upload an existing photo file instead.";
      setCameraError(msg);
    } finally {
      setIsStarting(false);
    }
  }, []);

  useEffect(() => {
    if (open && !capturedUrl) {
      startCamera();
    } else if (!open) {
      stopCamera();
      if (capturedUrl) {
        URL.revokeObjectURL(capturedUrl);
        setCapturedUrl(null);
      }
      setCapturedFile(null);
      setCameraError(null);
    }
    return () => {
      stopCamera();
    };
  }, [open, capturedUrl, startCamera, stopCamera]);

  const handleSnap = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    if (width < 100 || height < 100) {
      setCameraError("Camera frame is not ready yet. Please wait a moment and try again.");
      return;
    }

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setCameraError("Failed to initialize image capture. Please upload a photo file instead.");
      return;
    }

    ctx.drawImage(video, 0, 0, width, height);
    canvas.toBlob(
      (blob) => {
        if (!blob || blob.size === 0) {
          setCameraError("Captured photo was empty. Please try again.");
          return;
        }
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const file = new File([blob], `camera-scan-${timestamp}.jpg`, {
          type: "image/jpeg",
        });
        const preview = URL.createObjectURL(blob);
        stopCamera();
        setCapturedFile(file);
        setCapturedUrl(preview);
      },
      "image/jpeg",
      0.92
    );
  };

  const handleRetake = () => {
    if (capturedUrl) {
      URL.revokeObjectURL(capturedUrl);
    }
    setCapturedUrl(null);
    setCapturedFile(null);
    setCameraError(null);
  };

  const handleUsePhoto = () => {
    if (!capturedFile) return;
    onCapture(capturedFile);
    onOpenChange(false);
  };

  const handleSwitchToFile = () => {
    onOpenChange(false);
    onFallbackToUpload();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg sm:max-w-xl">
        <DialogHeader className="text-left space-y-1.5">
          <div className="flex items-center gap-2 text-brand">
            <div className="h-9 w-9 rounded-md bg-brand/10 flex items-center justify-center">
              <Camera className="h-5 w-5 text-brand" />
            </div>
            <DialogTitle>Scan / Snap Textbook Page</DialogTitle>
          </div>
          <DialogDescription>
            Hold the page flat in good lighting so printed text, handwriting, and diagrams are sharp.
          </DialogDescription>
        </DialogHeader>

        <canvas ref={canvasRef} className="hidden" />

        <div className="relative overflow-hidden rounded-lg border border-border bg-black/90 aspect-video flex items-center justify-center">
          {cameraError ? (
            <div className="p-6 text-center space-y-3 text-white">
              <AlertCircle className="h-8 w-8 text-amber-400 mx-auto" />
              <p className="text-xs leading-relaxed text-white/90 max-w-sm mx-auto">
                {cameraError}
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleSwitchToFile}
                className="gap-1.5"
              >
                <Upload className="h-4 w-4" />
                <span>Choose Photo File Instead</span>
              </Button>
            </div>
          ) : capturedUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={capturedUrl}
              alt="Captured page preview"
              className="h-full w-full object-contain"
            />
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="h-full w-full object-contain"
              />
              {isStarting && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 text-white text-xs">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span>Starting camera...</span>
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleSwitchToFile}
            className="gap-1.5 text-xs"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload from device</span>
          </Button>

          <div className="flex items-center gap-2">
            {capturedUrl ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={handleRetake}
                  className="gap-1.5"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Retake</span>
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={handleUsePhoto}
                  className="gap-1.5"
                >
                  <Check className="h-4 w-4" />
                  <span>Use This Photo</span>
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleSnap}
                disabled={isStarting || Boolean(cameraError)}
                className="gap-1.5"
              >
                <Camera className="h-4 w-4" />
                <span>Snap Photo</span>
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
