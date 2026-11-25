"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  playHalfwayBeep,
  playWarningTick,
  playModuleEndBeep,
  playSessionCompleteChime,
  testChimeSound,
} from "@/lib/sound";

export interface ModuleTiming {
  id: "lesson_note" | "summary" | "class_exercise" | "assignment";
  title: string;
  shortTitle: string;
  minutes: number;
}

export const DEFAULT_MODULE_TIMINGS: ModuleTiming[] = [
  {
    id: "lesson_note",
    title: "1. Lesson note",
    shortTitle: "Lesson note",
    minutes: 15,
  },
  {
    id: "summary",
    title: "2. Quick summary",
    shortTitle: "Summary",
    minutes: 5,
  },
  {
    id: "class_exercise",
    title: "3. Class exercise",
    shortTitle: "Exercise",
    minutes: 15,
  },
  {
    id: "assignment",
    title: "4. Homework assignment",
    shortTitle: "Assignment",
    minutes: 5,
  },
];

export type TimerStatus = "idle" | "running" | "paused" | "completed";

interface UseTeachingTimerOptions {
  planId?: string;
  onModuleTransition?: (fromIndex: number, toIndex: number) => void;
  onSessionComplete?: () => void;
}

export function useTeachingTimer({
  planId,
  onModuleTransition,
  onSessionComplete,
}: UseTeachingTimerOptions = {}) {
  const storageKey = planId ? `prepmate_teaching_timer_${planId}` : null;
  const volumeKey = "prepmate_timer_volume";

  // Initialize module timings from localStorage if available
  const [modules, setModules] = useState<ModuleTiming[]>(() => {
    if (typeof window !== "undefined" && storageKey) {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length === 4) {
            return parsed;
          }
        }
      } catch {
        // Fallback to defaults
      }
    }
    return DEFAULT_MODULE_TIMINGS;
  });

  // Volume: 0.0 to 1.0 (default 0.8)
  const [volume, setVolumeState] = useState<number>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(volumeKey);
        if (saved !== null) {
          const parsed = parseFloat(saved);
          if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) {
            return parsed;
          }
        }
      } catch {
        // Fallback to default
      }
    }
    return 0.8;
  });

  const [status, setStatus] = useState<TimerStatus>("idle");
  const [activeModuleIndex, setActiveModuleIndex] = useState<number>(0);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(() => {
    return (modules[0]?.minutes ?? 15) * 60;
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [lastCompletedModule, setLastCompletedModule] = useState<string | null>(
    null
  );
  const [halfwayAlert, setHalfwayAlert] = useState<boolean>(false);

  // References to keep callbacks and targets accurate without stale closures
  const targetEndTimeRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const modulesRef = useRef<ModuleTiming[]>(modules);
  modulesRef.current = modules;

  const statusRef = useRef<TimerStatus>(status);
  statusRef.current = status;

  const secondsRemainingRef = useRef<number>(secondsRemaining);
  secondsRemainingRef.current = secondsRemaining;

  const activeIndexRef = useRef<number>(activeModuleIndex);
  activeIndexRef.current = activeModuleIndex;

  const soundEnabledRef = useRef<boolean>(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const volumeRef = useRef<number>(volume);
  volumeRef.current = volume;

  const onModuleTransitionRef = useRef(onModuleTransition);
  onModuleTransitionRef.current = onModuleTransition;

  const onSessionCompleteRef = useRef(onSessionComplete);
  onSessionCompleteRef.current = onSessionComplete;

  // Sound event deduplication refs
  const hasPlayedHalfwayRef = useRef<boolean>(false);
  const lastWarningSecondRef = useRef<number | null>(null);

  // Sync timings when planId or storageKey changes
  useEffect(() => {
    if (storageKey && typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length === 4) {
            setModules(parsed);
            modulesRef.current = parsed;
            if (statusRef.current === "idle") {
              const sec = (parsed[activeIndexRef.current]?.minutes ?? 15) * 60;
              setSecondsRemaining(sec);
              secondsRemainingRef.current = sec;
            }
          }
        }
      } catch {
        // Fallback to defaults
      }
    }
  }, [storageKey]);

  // Save timing configuration changes to localStorage
  useEffect(() => {
    if (storageKey && typeof window !== "undefined") {
      try {
        localStorage.setItem(storageKey, JSON.stringify(modules));
      } catch {
        // Ignore localStorage quota errors
      }
    }
  }, [modules, storageKey]);

  // Save volume changes to localStorage
  const setVolume = useCallback((val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    setVolumeState(clamped);
    volumeRef.current = clamped;
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(volumeKey, clamped.toString());
      } catch {
        // Ignore localStorage errors
      }
    }
  }, []);

  // Clean up interval on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, []);

  // Total session allocated duration in minutes
  const totalSessionMinutes = modules.reduce((sum, m) => sum + m.minutes, 0);

  // Calculate total seconds remaining across all modules from active module onwards
  const calculateTotalSecondsRemaining = useCallback(() => {
    let remaining = secondsRemainingRef.current;
    const curIdx = activeIndexRef.current;
    for (let i = curIdx + 1; i < modulesRef.current.length; i++) {
      remaining += (modulesRef.current[i]?.minutes ?? 15) * 60;
    }
    return remaining;
  }, []);

  // Handle advancing to the next module or finishing
  const advanceModule = useCallback(
    (fromIdx: number) => {
      const currentList = modulesRef.current;
      const completedModuleName =
        currentList[fromIdx]?.shortTitle ?? `Module ${fromIdx + 1}`;
      setLastCompletedModule(completedModuleName);
      hasPlayedHalfwayRef.current = false;
      lastWarningSecondRef.current = null;
      setHalfwayAlert(false);

      if (fromIdx < currentList.length - 1) {
        const nextIdx = fromIdx + 1;
        const nextDurationSec = (currentList[nextIdx]?.minutes ?? 15) * 60;

        if (soundEnabledRef.current) {
          playModuleEndBeep(volumeRef.current);
        }

        setActiveModuleIndex(nextIdx);
        activeIndexRef.current = nextIdx;
        setSecondsRemaining(nextDurationSec);
        secondsRemainingRef.current = nextDurationSec;
        targetEndTimeRef.current = Date.now() + nextDurationSec * 1000;

        if (onModuleTransitionRef.current) {
          onModuleTransitionRef.current(fromIdx, nextIdx);
        }
      } else {
        // Entire teaching session complete
        if (soundEnabledRef.current) {
          playSessionCompleteChime(volumeRef.current);
        }

        setStatus("completed");
        statusRef.current = "completed";
        setSecondsRemaining(0);
        secondsRemainingRef.current = 0;
        targetEndTimeRef.current = null;

        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
          timerIntervalRef.current = null;
        }

        if (onSessionCompleteRef.current) {
          onSessionCompleteRef.current();
        }
      }
    },
    []
  );

  // Core ticker loop based on high-accuracy timestamp comparison
  const startIntervalLoop = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }

    timerIntervalRef.current = setInterval(() => {
      if (!targetEndTimeRef.current) return;

      const now = Date.now();
      const diffMs = targetEndTimeRef.current - now;
      const remainingSec = Math.max(0, Math.ceil(diffMs / 1000));

      setSecondsRemaining(remainingSec);
      secondsRemainingRef.current = remainingSec;

      const activeIdx = activeIndexRef.current;
      const allocatedSec = (modulesRef.current[activeIdx]?.minutes ?? 1) * 60;
      const halfwaySec = Math.floor(allocatedSec / 2);

      // Checkpoint 1: Halfway mark beep
      if (
        remainingSec === halfwaySec &&
        !hasPlayedHalfwayRef.current &&
        remainingSec > 0
      ) {
        hasPlayedHalfwayRef.current = true;
        if (soundEnabledRef.current) {
          playHalfwayBeep(volumeRef.current);
        }
        setHalfwayAlert(true);
        setTimeout(() => setHalfwayAlert(false), 4000);
      }

      // Checkpoint 2: Final 30 seconds continuous rhythmic countdown beeping
      if (remainingSec <= 30 && remainingSec > 0) {
        if (lastWarningSecondRef.current !== remainingSec) {
          lastWarningSecondRef.current = remainingSec;
          if (soundEnabledRef.current) {
            playWarningTick(remainingSec, volumeRef.current);
          }
        }
      }

      // Checkpoint 3: Module time lapsed
      if (remainingSec <= 0) {
        advanceModule(activeIdx);
      }
    }, 250);
  }, [advanceModule]);

  // Actions
  const start = useCallback(() => {
    const activeIdx = activeIndexRef.current;
    const duration =
      statusRef.current === "idle" || statusRef.current === "completed"
        ? (modulesRef.current[activeIdx]?.minutes ?? 15) * 60
        : secondsRemainingRef.current;

    setSecondsRemaining(duration);
    secondsRemainingRef.current = duration;
    targetEndTimeRef.current = Date.now() + duration * 1000;
    setStatus("running");
    statusRef.current = "running";
    startIntervalLoop();
  }, [startIntervalLoop]);

  const pause = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (targetEndTimeRef.current) {
      const now = Date.now();
      const diffMs = targetEndTimeRef.current - now;
      const rem = Math.max(0, Math.ceil(diffMs / 1000));
      setSecondsRemaining(rem);
      secondsRemainingRef.current = rem;
    }
    targetEndTimeRef.current = null;
    setStatus("paused");
    statusRef.current = "paused";
  }, []);

  const resume = useCallback(() => {
    const rem = secondsRemainingRef.current;
    targetEndTimeRef.current = Date.now() + rem * 1000;
    setStatus("running");
    statusRef.current = "running";
    startIntervalLoop();
  }, [startIntervalLoop]);

  const reset = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    targetEndTimeRef.current = null;
    setStatus("idle");
    statusRef.current = "idle";
    setActiveModuleIndex(0);
    activeIndexRef.current = 0;
    const initialSec = (modulesRef.current[0]?.minutes ?? 15) * 60;
    setSecondsRemaining(initialSec);
    secondsRemainingRef.current = initialSec;
    setLastCompletedModule(null);
    setHalfwayAlert(false);
    hasPlayedHalfwayRef.current = false;
    lastWarningSecondRef.current = null;
  }, []);

  const jumpToModule = useCallback(
    (index: number) => {
      if (index < 0 || index >= modulesRef.current.length) return;
      const newDurationSec = (modulesRef.current[index]?.minutes ?? 15) * 60;
      setActiveModuleIndex(index);
      activeIndexRef.current = index;
      setSecondsRemaining(newDurationSec);
      secondsRemainingRef.current = newDurationSec;
      hasPlayedHalfwayRef.current = false;
      lastWarningSecondRef.current = null;
      setHalfwayAlert(false);

      if (statusRef.current === "running") {
        targetEndTimeRef.current = Date.now() + newDurationSec * 1000;
        startIntervalLoop();
      } else {
        targetEndTimeRef.current = null;
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
          timerIntervalRef.current = null;
        }
      }
    },
    [startIntervalLoop]
  );

  const skipNext = useCallback(() => {
    const cur = activeIndexRef.current;
    if (cur < modulesRef.current.length - 1) {
      jumpToModule(cur + 1);
    }
  }, [jumpToModule]);

  const skipPrev = useCallback(() => {
    const cur = activeIndexRef.current;
    if (cur > 0) {
      jumpToModule(cur - 1);
    }
  }, [jumpToModule]);

  // Duration configuration setters
  const updateModuleMinutes = useCallback(
    (index: number, minutes: number) => {
      const validMinutes = Math.max(1, Math.min(180, Math.round(minutes)));
      const oldMinutes = modulesRef.current[index]?.minutes ?? 15;
      const diffSec = (validMinutes - oldMinutes) * 60;

      setModules((prev) => {
        const next = [...prev];
        next[index] = { ...next[index], minutes: validMinutes };
        modulesRef.current = next;
        return next;
      });

      // If updating currently active module:
      if (index === activeIndexRef.current) {
        if (statusRef.current === "idle") {
          const newSec = validMinutes * 60;
          setSecondsRemaining(newSec);
          secondsRemainingRef.current = newSec;
        } else if (statusRef.current === "running") {
          if (targetEndTimeRef.current) {
            targetEndTimeRef.current += diffSec * 1000;
          }
          setSecondsRemaining((prev) => {
            const updated = Math.max(1, prev + diffSec);
            secondsRemainingRef.current = updated;
            return updated;
          });
        } else if (statusRef.current === "paused") {
          setSecondsRemaining((prev) => {
            const updated = Math.max(1, prev + diffSec);
            secondsRemainingRef.current = updated;
            return updated;
          });
        }
      }
    },
    []
  );

  const setAllEqualMinutes = useCallback(
    (minutes: number) => {
      const validMinutes = Math.max(1, Math.min(180, Math.round(minutes)));
      setModules((prev) => {
        const next = prev.map((m) => ({ ...m, minutes: validMinutes }));
        modulesRef.current = next;
        return next;
      });

      if (statusRef.current === "idle") {
        const newSec = validMinutes * 60;
        setSecondsRemaining(newSec);
        secondsRemainingRef.current = newSec;
      }
    },
    []
  );

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const testSound = useCallback(() => {
    testChimeSound(volumeRef.current);
  }, []);

  const isWarningPhase = secondsRemaining <= 30 && secondsRemaining > 0 && status === "running";

  return {
    modules,
    status,
    activeModuleIndex,
    activeModule: modules[activeModuleIndex] || modules[0],
    secondsRemaining,
    totalSessionMinutes,
    totalSecondsRemaining: calculateTotalSecondsRemaining(),
    soundEnabled,
    volume,
    halfwayAlert,
    isWarningPhase,
    lastCompletedModule,
    // Controls
    start,
    pause,
    resume,
    reset,
    jumpToModule,
    skipNext,
    skipPrev,
    updateModuleMinutes,
    setAllEqualMinutes,
    toggleSound,
    setVolume,
    testSound,
  };
}
