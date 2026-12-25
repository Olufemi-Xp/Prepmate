"use client";

import { useState, useRef, useEffect, useCallback } from "react";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: ((ev: Event) => void) | null;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: ((ev: Event) => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function joinTranscriptParts(...parts: string[]): string {
  let out = "";
  for (const raw of parts) {
    const piece = raw.trim();
    if (!piece) continue;
    if (!out) {
      out = piece;
    } else {
      out = `${out} ${piece}`;
    }
  }
  return out;
}

function mapSpeechError(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone permission was denied. Allow mic access in your browser settings and try again.";
    case "no-speech":
      return "No speech detected. Try speaking closer to your microphone.";
    case "audio-capture":
      return "No microphone was found. Check that your microphone is connected.";
    case "network":
      return "Speech recognition needs an internet connection to transcribe audio.";
    default:
      return "Voice input could not start. You can still type your notes directly.";
  }
}

export interface UseSpeechRecognitionOptions {
  currentValue: string;
  maxLength?: number;
  lang?: string;
  onTranscriptChange: (nextValue: string) => void;
}

export function useSpeechRecognition({
  currentValue,
  maxLength = 1000,
  lang = "en-US",
  onTranscriptChange,
}: UseSpeechRecognitionOptions) {
  const [isSupported, setIsSupported] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const baseTextRef = useRef<string>("");
  const finalTranscriptRef = useRef<string>("");
  const isManualStopRef = useRef<boolean>(false);
  const onTranscriptChangeRef = useRef(onTranscriptChange);

  useEffect(() => {
    onTranscriptChangeRef.current = onTranscriptChange;
  }, [onTranscriptChange]);

  useEffect(() => {
    setIsSupported(Boolean(getSpeechRecognitionConstructor()));
  }, []);

  const cleanupRecognition = useCallback(() => {
    const rec = recognitionRef.current;
    if (!rec) return;
    rec.onstart = null;
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;
    try {
      rec.abort();
    } catch {
      // Ignore abort errors during cleanup
    }
    recognitionRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      cleanupRecognition();
    };
  }, [cleanupRecognition]);

  const stopListening = useCallback(() => {
    isManualStopRef.current = true;
    const rec = recognitionRef.current;
    if (rec) {
      try {
        rec.stop();
      } catch {
        cleanupRecognition();
        setIsListening(false);
      }
    } else {
      setIsListening(false);
    }
  }, [cleanupRecognition]);

  const startListening = useCallback(() => {
    setError(null);
    const SpeechRec = getSpeechRecognitionConstructor();
    if (!SpeechRec) {
      setIsSupported(false);
      setError("Voice input is not supported in this browser. Try Chrome, Edge, or Safari.");
      return;
    }

    // Stop any leftover instance before starting a fresh session
    cleanupRecognition();

    try {
      const recognition = new SpeechRec();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = lang;

      baseTextRef.current = currentValue;
      finalTranscriptRef.current = "";
      isManualStopRef.current = false;

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
      };

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let interim = "";
        let newlyFinal = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result?.[0]?.transcript ?? "";
          if (!text) continue;
          if (result.isFinal) {
            newlyFinal = joinTranscriptParts(newlyFinal, text);
          } else {
            interim = joinTranscriptParts(interim, text);
          }
        }

        if (newlyFinal) {
          finalTranscriptRef.current = joinTranscriptParts(
            finalTranscriptRef.current,
            newlyFinal
          );
        }

        const combined = joinTranscriptParts(
          baseTextRef.current,
          finalTranscriptRef.current,
          interim
        );

        const clamped =
          combined.length > maxLength ? combined.slice(0, maxLength) : combined;

        onTranscriptChangeRef.current(clamped);
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        if (event.error === "aborted" && isManualStopRef.current) {
          return;
        }
        setError(mapSpeechError(event.error));
        setIsListening(false);
        cleanupRecognition();
      };

      recognition.onend = () => {
        // Commit final transcript without any leftover interim words
        const committed = joinTranscriptParts(
          baseTextRef.current,
          finalTranscriptRef.current
        );
        const clamped =
          committed.length > maxLength ? committed.slice(0, maxLength) : committed;
        if (finalTranscriptRef.current) {
          onTranscriptChangeRef.current(clamped);
        }
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setError("Could not start voice recognition. Check your browser microphone permissions.");
      setIsListening(false);
      cleanupRecognition();
    }
  }, [cleanupRecognition, currentValue, lang, maxLength]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isSupported,
    isListening,
    error,
    startListening,
    stopListening,
    toggleListening,
    clearError,
  };
}
