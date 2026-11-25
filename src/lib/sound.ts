/**
 * Web Audio API synthesizer for classroom timer notifications.
 * Generates smooth, pleasant chime tones without external audio file dependencies.
 */

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;

    if (!sharedAudioContext || sharedAudioContext.state === "closed") {
      sharedAudioContext = new AudioCtx();
    }

    if (sharedAudioContext.state === "suspended") {
      sharedAudioContext.resume().catch(() => {});
    }

    return sharedAudioContext;
  } catch (err) {
    console.warn("[Sound] Web Audio API not supported or blocked:", err);
    return null;
  }
}

/**
 * Play a gentle bell tone with smooth attack and exponential decay.
 * masterVolume: 0.0 to 1.0 (defaults to 1.0)
 */
function playTone(
  ctx: AudioContext,
  frequency: number,
  startTime: number,
  duration: number,
  baseVolume = 0.3,
  masterVolume = 1.0
) {
  if (masterVolume <= 0) return;

  try {
    const effectiveVolume = Math.max(0.0001, baseVolume * masterVolume);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, startTime);

    // Smooth attack & exponential decay to prevent audio pops
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(effectiveVolume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  } catch (err) {
    console.warn("[Sound] Error playing tone:", err);
  }
}

/**
 * Play a cool, subtly loud checkpoint chime when a module reaches halfway.
 * Signals the teacher that 50% of the module's time has elapsed.
 */
export function playHalfwayBeep(masterVolume = 1.0): void {
  const ctx = getAudioContext();
  if (!ctx || masterVolume <= 0) return;

  const now = ctx.currentTime;
  // Two-tone rising harmonic: E5 (659.25 Hz) -> A5 (880 Hz)
  playTone(ctx, 659.25, now, 0.22, 0.42, masterVolume);
  playTone(ctx, 880, now + 0.16, 0.38, 0.48, masterVolume);
}

/**
 * Rhythmic countdown tick played every second during the final 30 seconds.
 * Keeps continuous pace so the teacher knows the module is about to conclude.
 */
export function playWarningTick(secondsRemaining: number, masterVolume = 1.0): void {
  const ctx = getAudioContext();
  if (!ctx || masterVolume <= 0) return;

  const now = ctx.currentTime;

  if (secondsRemaining <= 10) {
    // Final 10 seconds: slightly higher pitch, crisp alert pip
    playTone(ctx, 987.77, now, 0.09, 0.35, masterVolume); // B5
  } else {
    // 30 down to 11 seconds: gentle, focused rhythmic pip
    playTone(ctx, 783.99, now, 0.08, 0.28, masterVolume); // G5
  }
}

/**
 * Play a clear two-tone chime when a teaching module timer lapses.
 * Signals the teacher to move to the next module.
 */
export function playModuleEndBeep(masterVolume = 1.0): void {
  const ctx = getAudioContext();
  if (!ctx || masterVolume <= 0) return;

  const now = ctx.currentTime;
  // Tone 1: 880 Hz (A5), Tone 2: 1174.66 Hz (D6)
  playTone(ctx, 880, now, 0.22, 0.5, masterVolume);
  playTone(ctx, 1174.66, now + 0.18, 0.5, 0.55, masterVolume);
}

/**
 * Play a celebratory 4-note completion chime when the entire teaching session ends.
 */
export function playSessionCompleteChime(masterVolume = 1.0): void {
  const ctx = getAudioContext();
  if (!ctx || masterVolume <= 0) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  notes.forEach((freq, idx) => {
    playTone(ctx, freq, now + idx * 0.16, 0.5, 0.5, masterVolume);
  });
}

/**
 * Single pleasant chime for testing teacher's audio output.
 */
export function testChimeSound(masterVolume = 1.0): void {
  const ctx = getAudioContext();
  if (!ctx || masterVolume <= 0) return;

  const now = ctx.currentTime;
  playTone(ctx, 987.77, now, 0.35, 0.45, masterVolume); // B5
}
