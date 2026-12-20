"use client";

import { VOICE_PRESETS, type VoiceStyle } from "@/app/lib/dog-types";

let sharedCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedCtx) sharedCtx = new AudioCtor();
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume().catch(() => undefined);
  }
  return sharedCtx;
}

export type DogSoundKind =
  | "woof"
  | "yap"
  | "boop"
  | "chime"
  | "ball"
  | "treat"
  | "heart"
  | "ring"
  | "pickup"
  | "hangup"
  | "sneeze"
  | "win"
  | "fetch";

function makeNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

export function playDogSound(kind: DogSoundKind, enabled = true, pitchMult = 1): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.82, now);
  master.connect(ctx.destination);

  const tone = (
    f0: number,
    f1: number,
    offset: number,
    dur: number,
    vol: number,
    type: OscillatorType = "triangle",
    filterHz?: number,
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(55, f0 * pitchMult), now + offset);
    osc.frequency.exponentialRampToValueAtTime(Math.max(45, f1 * pitchMult), now + offset + dur);
    gain.gain.setValueAtTime(0.0001, now + offset);
    gain.gain.linearRampToValueAtTime(vol, now + offset + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);

    if (filterHz) {
      const filt = ctx.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.setValueAtTime(filterHz * pitchMult, now + offset);
      filt.Q.setValueAtTime(2.2, now + offset);
      osc.connect(filt);
      filt.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(master);
    osc.start(now + offset);
    osc.stop(now + offset + dur + 0.04);
  };

  const puff = (offset: number, dur: number, vol: number, freq: number) => {
    const src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer(ctx, dur);
    const filt = ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.setValueAtTime(freq, now + offset);
    filt.Q.setValueAtTime(1.8, now + offset);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now + offset);
    g.gain.linearRampToValueAtTime(vol, now + offset + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(master);
    src.start(now + offset);
    src.stop(now + offset + dur + 0.02);
  };

  if (kind === "woof") {
    // Layered warm filtered bark + soft chest breath
    tone(290, 125, 0, 0.16, 0.13, "sawtooth", 680);
    tone(195, 92, 0.015, 0.15, 0.09, "triangle", 460);
    puff(0, 0.11, 0.055, 520);
  } else if (kind === "yap") {
    tone(590, 310, 0, 0.09, 0.09, "triangle", 1100);
    puff(0, 0.05, 0.025, 1100);
    tone(680, 390, 0.14, 0.1, 0.095, "triangle", 1250);
  } else if (kind === "boop") {
    tone(520, 860, 0, 0.09, 0.09, "sine");
    tone(780, 1040, 0.035, 0.06, 0.045, "triangle");
  } else if (kind === "sneeze") {
    puff(0, 0.12, 0.09, 1850);
    tone(680, 260, 0, 0.08, 0.045, "triangle", 900);
  } else if (kind === "ball") {
    // Rubber squeaky ball!
    tone(880, 1480, 0, 0.085, 0.075, "sine");
    tone(1320, 740, 0.09, 0.095, 0.065, "sine");
  } else if (kind === "fetch") {
    tone(392, 523, 0, 0.08, 0.06, "triangle");
    tone(523, 659, 0.09, 0.09, 0.06, "triangle");
    tone(659, 784, 0.18, 0.12, 0.065, "sine");
    puff(0.24, 0.06, 0.03, 950);
  } else if (kind === "treat") {
    // Happy crunch + sweet sparkle
    puff(0, 0.05, 0.055, 2200);
    puff(0.07, 0.05, 0.045, 2400);
    tone(523, 659, 0.1, 0.09, 0.055, "sine");
    tone(784, 1046, 0.18, 0.14, 0.055, "sine");
  } else if (kind === "heart") {
    // Warm acoustic harp chord
    tone(523.25, 523.25, 0, 0.28, 0.05, "sine");
    tone(659.25, 659.25, 0.07, 0.3, 0.05, "sine");
    tone(783.99, 783.99, 0.14, 0.34, 0.045, "sine");
    tone(1046.5, 1046.5, 0.21, 0.38, 0.032, "sine");
  } else if (kind === "win") {
    tone(523.25, 523.25, 0, 0.12, 0.065, "triangle");
    tone(659.25, 659.25, 0.1, 0.12, 0.065, "triangle");
    tone(783.99, 783.99, 0.2, 0.14, 0.065, "triangle");
    tone(1046.5, 1046.5, 0.31, 0.32, 0.07, "sine");
  } else if (kind === "ring") {
    // Soft warm marimba ringtone
    tone(587.33, 587.33, 0, 0.13, 0.06, "sine");
    tone(783.99, 783.99, 0.14, 0.18, 0.055, "sine");
    tone(587.33, 587.33, 0.44, 0.13, 0.055, "sine");
    tone(783.99, 783.99, 0.58, 0.2, 0.05, "sine");
  } else if (kind === "pickup") {
    tone(440, 587, 0, 0.11, 0.065, "sine");
    tone(587, 880, 0.1, 0.22, 0.065, "sine");
  } else if (kind === "hangup") {
    tone(440, 329, 0, 0.16, 0.055, "sine");
    tone(329, 220, 0.16, 0.22, 0.045, "sine");
  } else {
    tone(493.88, 659.25, 0, 0.18, 0.045, "sine");
  }
}

export function playBarkSequence(count: number, voiceStyle: VoiceStyle, enabled = true, pitchOverride?: number): void {
  if (!enabled) return;
  const clamped = Math.max(1, Math.min(5, count));
  const kind: DogSoundKind = voiceStyle === "puppy" || voiceStyle === "zoomie" ? "yap" : "woof";
  const mult = pitchOverride ? Math.max(0.75, Math.min(1.4, pitchOverride / 1.1)) : 1;
  for (let i = 0; i < clamped; i++) {
    window.setTimeout(() => playDogSound(kind, enabled, mult * (0.94 + i * 0.045)), i * 210);
  }
}

export function speakAsDog(
  text: string,
  voiceStyle: VoiceStyle,
  opts?: {
    pitch?: number;
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  },
): SpeechSynthesisUtterance | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    opts?.onError?.();
    return null;
  }

  const preset = VOICE_PRESETS[voiceStyle];
  const synthesis = window.speechSynthesis;
  const cleanText = text.replace(/\*[^*]+\*/g, "").trim();
  const utterance = new SpeechSynthesisUtterance(cleanText || text);
  const voices = synthesis.getVoices();
  const preferred =
    voices.find((v) => /^en(?:-|_)/i.test(v.lang) && /natural|google|aria|samantha|enhanced|premium/i.test(v.name)) ??
    voices.find((v) => /^en(?:-|_)/i.test(v.lang));
  if (preferred) utterance.voice = preferred;
  utterance.pitch = opts?.pitch ?? preset.pitch;
  utterance.rate = opts?.rate ?? preset.rate;

  utterance.onstart = () => opts?.onStart?.();
  utterance.onend = () => opts?.onEnd?.();
  utterance.onerror = (ev) => {
    if (ev.error !== "canceled" && ev.error !== "interrupted") opts?.onError?.();
    else opts?.onEnd?.();
  };

  try {
    synthesis.cancel();
    synthesis.speak(utterance);
    return utterance;
  } catch {
    opts?.onError?.();
    return null;
  }
}

export function stopDogSpeech(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
