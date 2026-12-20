"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CustomDogAvatar, TennisBall } from "@/app/components/dog-characters";
import { SiteNav } from "@/app/components/site-nav";
import { playBarkSequence, playDogSound, speakAsDog, stopDogSpeech } from "@/app/lib/dog-audio";
import {
  DOG_SOUND_CUES,
  PROMPT_CATEGORIES,
  extractUserName,
  getCallGreeting,
  getDogWelcome,
  interpretBarkSpectrum,
  replyToDogQuestion,
  translateHumanToDog,
  type DogSoundCue,
  type HumanToDogResult,
} from "@/app/lib/dog-brain";
import {
  BACKDROP_THEMES,
  RIO_PROFILE,
  VOICE_PRESETS,
  getDogArchetype,
  loadKennel,
  loadSavedProfile,
  saveDogToKennel,
  setActiveDogId,
  type DogMood,
  type DogProfile,
} from "@/app/lib/dog-types";
import { drawKeepsakeFromSvgElement } from "@/app/lib/illustrate-image";

type ChatEntry = {
  id: number;
  speaker: "you" | "dog";
  text: string;
  time: string;
  barkLine?: string;
  mood?: DogMood;
  game?: { type: "cups-3"; winningCup: number; resolved?: boolean };
};

type StudioTab = "chat" | "call" | "translator" | "voice";
type CallState = "idle" | "connecting" | "ringing" | "connected" | "ended";

type SpeechRecognitionResultLike = ArrayLike<{ transcript: string }> & { isFinal: boolean };
type SpeechRecognitionEventLike = { resultIndex: number; results: ArrayLike<SpeechRecognitionResultLike> };
type BrowserSpeechRecognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
};
type SpeechWin = Window & {
  SpeechRecognition?: new () => BrowserSpeechRecognition;
  webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
};

const MOOD_LABELS: Record<DogMood, string> = {
  idle: "Ready & wagging",
  listening: "Listening closely",
  thinking: "Head tilting…",
  speaking: "Speaking aloud",
  happy: "Happy",
  excited: "Excited!",
  love: "Pure love",
  mischief: "Cookie mode",
  sleepy: "Cozy",
  comfort: "Right beside you",
  bark: "Woof mode",
  tilt: "Curious tilt",
  playful: "Play bow",
  proud: "Very proud",
};

const TRANSLATOR_PRESETS = [
  "Who wants to go for a walk and get a cookie?",
  "Time for a bath!",
  "I love you so much, good dog!",
  "Want a piece of cheese or go for a car ride?",
];

const FETCH_FINDS = [
  "a very serious stick twice their size",
  "the legendary missing left sock",
  "a squeaky yellow duck (squeaked four times)",
  "a tennis ball covered in pure enthusiasm",
  "one slightly crushed cardboard box lid",
  "a leaf that looked suspiciously like a butterfly",
];

const DOG_FORTUNES = [
  "Today's forecast: high chance of warm sunbeams and one unexpected biscuit.",
  "Greet the person you love like you haven't seen them in seven years.",
  "Drink fresh water, stretch both shoulders, and sit near the quiet warmth.",
  "Not every shadow outside is a squirrel — still worth one polite look.",
  "Forgive quickly, nap proudly, and never ignore a soft patch of grass.",
];

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function TalkStudio() {
  const [kennel, setKennel] = useState<DogProfile[]>([]);
  const [activeDogId, setLocalActiveId] = useState<string>("rio");
  const [activeTab, setActiveTab] = useState<StudioTab>("chat");
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [userName, setUserName] = useState<string | undefined>(undefined);
  const [input, setInput] = useState("");
  const [mood, setMood] = useState<DogMood>("happy");
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [handsFree, setHandsFree] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [voicePitch, setVoicePitch] = useState(1.25);
  const [voiceRate, setVoiceRate] = useState(1.0);
  const [toast, setToast] = useState("");

  // Session Bond stats
  const [boops, setBoops] = useState(0);
  const [treats, setTreats] = useState(0);
  const [wins, setWins] = useState(0);
  const [showMoodCheck, setShowMoodCheck] = useState(false);

  // Teach quick memory drawer
  const [showTeach, setShowTeach] = useState(false);
  const [teachKey, setTeachKey] = useState("");
  const [teachVal, setTeachVal] = useState("");

  // Call Your Dog state
  const [callState, setCallState] = useState<CallState>("idle");
  const [callSeconds, setCallSeconds] = useState(0);
  const [callMuted, setCallMuted] = useState(false);
  const [callCaption, setCallCaption] = useState("");
  const [callTurns, setCallTurns] = useState(0);
  const [callTreats, setCallTreats] = useState(0);
  const [showCallLog, setShowCallLog] = useState(false);
  const [callLog, setCallLog] = useState<Array<{ who: "you" | "dog"; text: string }>>([]);

  // Translator state
  const [transMode, setTransMode] = useState<"h2d" | "d2h">("h2d");
  const [h2dInput, setH2dInput] = useState(TRANSLATOR_PRESETS[0]);
  const [h2dResult, setH2dResult] = useState<HumanToDogResult | null>(null);
  const [cueGroup, setCueGroup] = useState<"All" | "Play" | "Food" | "Feelings" | "Alerts">("All");
  const [selectedCue, setSelectedCue] = useState<DogSoundCue | null>(null);
  const [micMeterActive, setMicMeterActive] = useState(false);
  const [micCountdown, setMicCountdown] = useState(0);
  const [micReading, setMicReading] = useState<{ label: string; translation: string; detail: string; mood: DogMood } | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const spectrumCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const recRef = useRef<BrowserSpeechRecognition | null>(null);
  const msgCounter = useRef(1);
  const meterStreamRef = useRef<MediaStream | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const meterCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const ringTimerRef = useRef<number | null>(null);
  const handsFreeRef = useRef(false);
  const callStateRef = useRef<CallState>("idle");

  const activeDog: DogProfile = kennel.find((d) => d.id === activeDogId) ?? RIO_PROFILE;
  const theme = BACKDROP_THEMES[activeDog.appearance.backdrop] ?? BACKDROP_THEMES.blush;
  const archetype = getDogArchetype(activeDog.personality);

  useEffect(() => { handsFreeRef.current = handsFree; }, [handsFree]);
  useEffect(() => { callStateRef.current = callState; }, [callState]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      if (tabParam === "translator" || tabParam === "voice" || tabParam === "chat" || tabParam === "call") {
        setActiveTab(tabParam);
      }

      const loadedKennel = loadKennel();
      setKennel(loadedKennel);
      const activeSaved = loadSavedProfile();
      const wantsRio = params.get("dog") === "rio";
      const chosen = !wantsRio && activeSaved ? activeSaved : RIO_PROFILE;
      setLocalActiveId(chosen.id);
      setVoicePitch(chosen.voicePitch);
      setVoiceRate(chosen.voiceRate);

      const welcome = getDogWelcome(chosen);
      setMessages([{ id: msgCounter.current++, speaker: "dog", text: welcome.text, time: nowTime(), barkLine: welcome.barkLine, mood: welcome.mood }]);
      setFollowUps(welcome.followUps ?? []);
      setMood(welcome.mood);
      setH2dResult(translateHumanToDog(TRANSLATOR_PRESETS[0], chosen.name));
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (chatScrollRef.current) chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
  }, [messages, isThinking]);

  useEffect(() => {
    if (callState !== "connected") return;
    const t = window.setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [callState]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  function stopMicMeter() {
    if (meterRafRef.current) { window.cancelAnimationFrame(meterRafRef.current); meterRafRef.current = null; }
    meterStreamRef.current?.getTracks().forEach((t) => t.stop());
    meterStreamRef.current = null;
    void meterCtxRef.current?.close().catch(() => undefined);
    meterCtxRef.current = null;
    setMicMeterActive(false);
    setMicCountdown(0);
  }

  useEffect(() => () => {
    recRef.current?.abort();
    stopDogSpeech();
    if (meterRafRef.current) window.cancelAnimationFrame(meterRafRef.current);
    meterStreamRef.current?.getTracks().forEach((t) => t.stop());
    void meterCtxRef.current?.close().catch(() => undefined);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (ringTimerRef.current) window.clearTimeout(ringTimerRef.current);
  }, []);

  function fmt(sec: number): string {
    return `${Math.floor(sec / 60).toString().padStart(2, "0")}:${(sec % 60).toString().padStart(2, "0")}`;
  }

  function pushDogMsg(text: string, nextMood: DogMood, barkLine: string, sound: Parameters<typeof playDogSound>[0], extra?: Partial<ChatEntry>) {
    setMessages((curr) => [
      ...curr,
      { id: msgCounter.current++, speaker: "dog", text, time: nowTime(), barkLine, mood: nextMood, ...extra },
    ]);
    setMood(nextMood);
    setCallCaption(text);
    setCallLog((prev) => [...prev.slice(-11), { who: "dog", text }]);
    playDogSound(sound, sfxEnabled, voicePitch / 1.15);
  }

  function switchDog(dog: DogProfile) {
    stopDogSpeech();
    recRef.current?.abort();
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (ringTimerRef.current) window.clearTimeout(ringTimerRef.current);
    setCallState("idle");
    setCallSeconds(0);
    setCallLog([]);
    setLocalActiveId(dog.id);
    setVoicePitch(dog.voicePitch);
    setVoiceRate(dog.voiceRate);
    if (dog.id !== "rio") setActiveDogId(dog.id);
    const welcome = getDogWelcome(dog);
    setMessages([{ id: msgCounter.current++, speaker: "dog", text: welcome.text, time: nowTime(), barkLine: welcome.barkLine, mood: welcome.mood }]);
    setFollowUps(welcome.followUps ?? []);
    setMood(welcome.mood);
    setSelectedCue(null);
    setH2dResult(translateHumanToDog(h2dInput, dog.name));
    playDogSound(welcome.soundCue, sfxEnabled);
  }

  function speakText(text: string, onDone?: () => void) {
    setIsSpeaking(true);
    setMood("speaking");
    speakAsDog(text, activeDog.voiceStyle, {
      pitch: voicePitch,
      rate: voiceRate,
      onEnd: () => {
        setIsSpeaking(false);
        setMood("happy");
        onDone?.();
      },
      onError: () => {
        setIsSpeaking(false);
        setMood("idle");
        setToast("Voice playback isn't available in this browser.");
      },
    });
  }

  function startVoiceListening(forTranslator = false) {
    if (isListening) {
      recRef.current?.abort();
      recRef.current = null;
      setIsListening(false);
      setMood("idle");
      return;
    }

    const win = window as SpeechWin;
    const Recognition = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!Recognition) {
      setToast("Voice mic needs Chrome or Edge — tap any quick prompt below!");
      return;
    }

    stopDogSpeech();
    const rec = new Recognition();
    rec.lang = navigator.language || "en-US";
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      let interim = "";
      let finalStr = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0]?.transcript ?? "";
        if (event.results[i].isFinal) finalStr += chunk;
        else interim += chunk;
      }
      setLiveTranscript(finalStr || interim);
      if (finalStr.trim()) {
        recRef.current = null;
        setIsListening(false);
        if (forTranslator) {
          setH2dInput(finalStr.trim());
          runHumanToDog(finalStr.trim());
        } else {
          sendQuestion(finalStr.trim(), true);
        }
      }
    };

    rec.onerror = (ev) => {
      if (ev.error !== "aborted") setToast("Couldn't catch that — check mic permission and try again.");
      setIsListening(false);
      setMood("idle");
    };
    rec.onend = () => {
      if (recRef.current === rec) recRef.current = null;
      setIsListening(false);
    };

    try {
      setLiveTranscript("");
      setIsListening(true);
      setMood("listening");
      recRef.current = rec;
      rec.start();
    } catch {
      setIsListening(false);
      setMood("idle");
      setToast("Microphone could not start.");
    }
  }

  function sendQuestion(rawText: string, forceSpeak = false) {
    const clean = rawText.trim();
    if (!clean || isThinking) return;

    const detected = extractUserName(clean);
    if (detected) setUserName(detected);

    setMessages((curr) => [...curr, { id: msgCounter.current++, speaker: "you", text: clean, time: nowTime() }]);
    setCallLog((prev) => [...prev.slice(-11), { who: "you", text: clean }]);
    setInput("");
    setLiveTranscript("");
    setIsThinking(true);
    setMood("thinking");

    const priorDogTexts = messages.filter((m) => m.speaker === "dog").slice(-8).map((m) => m.text);

    window.setTimeout(() => {
      const reply = replyToDogQuestion(activeDog, clean, {
        userName: detected ?? userName,
        priorDogTexts,
        turnCount: messages.length,
      });
      pushDogMsg(reply.text, reply.mood, reply.barkLine, reply.soundCue);
      setFollowUps(reply.followUps ?? []);
      setIsThinking(false);
      if (callStateRef.current === "connected") setCallTurns((n) => n + 1);

      const shouldSpeak =
        forceSpeak ||
        (activeTab === "voice" && autoSpeak) ||
        (activeTab === "call" && callStateRef.current === "connected" && autoSpeak);

      if (shouldSpeak) {
        speakText(reply.text, () => {
          if (
            (activeTab === "voice" && handsFreeRef.current) ||
            (activeTab === "call" && callStateRef.current === "connected" && handsFreeRef.current && !callMuted)
          ) {
            window.setTimeout(() => startVoiceListening(false), 320);
          }
        });
      }
    }, 300);
  }

  // Interactive mini-games
  function startCupGame() {
    const winningCup = msgCounter.current % 3;
    setMessages((curr) => [...curr, { id: msgCounter.current++, speaker: "you", text: "Let's play Hide the Treat!", time: nowTime() }]);
    pushDogMsg(
      "I shuffled three upside-down cups and tucked one crunchy biscuit underneath. Which cup hides the treat?",
      "mischief",
      "*sneaky cup shuffle*",
      "treat",
      { game: { type: "cups-3", winningCup } },
    );
  }

  function pickCup(msgId: number, chosenIdx: number, winningCup: number) {
    const won = chosenIdx === winningCup;
    const labels = ["Left", "Middle", "Right"];
    setMessages((curr) =>
      curr.map((m) => (m.id === msgId && m.game ? { ...m, game: { ...m.game, resolved: true } } : m)),
    );
    if (won) {
      setWins((w) => w + 1);
      setTreats((t) => t + 1);
      pushDogMsg(
        `YES!! Under the ${labels[chosenIdx]} cup!! You found the golden biscuit — certified detective!`,
        "proud",
        "*confetti wag!*",
        "win",
      );
    } else {
      pushDogMsg(
        `Ooh, close! It was under the ${labels[winningCup]} cup — honestly I almost ate it mid-shuffle.`,
        "mischief",
        "*crumbs on nose*",
        "sneeze",
      );
    }
  }

  function playFetch() {
    const item = FETCH_FINDS[msgCounter.current % FETCH_FINDS.length];
    setMessages((curr) => [...curr, { id: msgCounter.current++, speaker: "you", text: "*throws ball across the yard*", time: nowTime() }]);
    pushDogMsg(
      `*sprints at full speed* Got it! Wait — I got slightly distracted and brought back ${item}. Throw again?`,
      "playful",
      "WOOF! *zoomie return*",
      "fetch",
    );
  }

  function drawFortune() {
    const line = DOG_FORTUNES[msgCounter.current % DOG_FORTUNES.length];
    pushDogMsg(line, "proud", "*wise slow blink*", "heart");
  }

  function clearConversation() {
    const welcome = getDogWelcome(activeDog);
    setMessages([{ id: msgCounter.current++, speaker: "dog", text: welcome.text, time: nowTime(), barkLine: welcome.barkLine, mood: welcome.mood }]);
    setFollowUps(welcome.followUps ?? []);
    setMood("happy");
    setToast("Started a fresh conversation.");
  }

  // Call flow
  function startCall() {
    stopDogSpeech();
    recRef.current?.abort();
    setCallState("connecting");
    setCallSeconds(0);
    setCallTurns(0);
    setCallTreats(0);
    setCallLog([]);
    setCallCaption(`Connecting to ${activeDog.name}…`);
    setMood("tilt");

    timerRef.current = window.setTimeout(() => {
      setCallState("ringing");
      setCallCaption(`Ringing ${activeDog.name}…`);
      playDogSound("ring", sfxEnabled);
    }, 550);

    ringTimerRef.current = window.setTimeout(() => {
      const greeting = getCallGreeting(activeDog);
      setCallState("connected");
      setCallCaption(greeting.text);
      setCallLog([{ who: "dog", text: greeting.text }]);
      setMood(greeting.mood);
      playDogSound("pickup", sfxEnabled);
      if (autoSpeak) speakText(greeting.text);
    }, 2200);
  }

  function endCall() {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (ringTimerRef.current) window.clearTimeout(ringTimerRef.current);
    recRef.current?.abort();
    stopDogSpeech();
    playDogSound("hangup", sfxEnabled);
    setCallState("ended");
    setMood("comfort");
    setCallCaption(`“Thanks for calling me! Come back soon!”`);
  }

  function callAction(kind: "boop" | "treat" | "ball") {
    if (kind === "boop") {
      setBoops((b) => b + 1);
      sendQuestion("Boop your nose!", true);
    } else if (kind === "treat") {
      setTreats((t) => t + 1);
      setCallTreats((c) => c + 1);
      sendQuestion("Want a cookie?", true);
    } else {
      sendQuestion("Want to chase the tennis ball?", true);
    }
  }

  // Translator
  function runHumanToDog(phrase = h2dInput) {
    if (!phrase.trim()) return;
    const res = translateHumanToDog(phrase, activeDog.name);
    setH2dResult(res);
    setMood(res.mood);
    playBarkSequence(res.barkCount, activeDog.voiceStyle, sfxEnabled, voicePitch);
  }

  async function copyTranslation() {
    if (!h2dResult) return;
    try {
      await navigator.clipboard.writeText(`${activeDog.name} heard: "${h2dResult.dogHears}" (${h2dResult.barkSequence})`);
      setToast("Copied translation!");
    } catch {
      setToast("Could not copy — select the text manually.");
    }
  }

  function pickSoundCue(cue: DogSoundCue) {
    setSelectedCue(cue);
    setMood(cue.mood);
    playDogSound(cue.soundCue, sfxEnabled, voicePitch / 1.15);
    if (autoSpeak) speakText(cue.translation);
  }

  async function toggleMicBarkListener() {
    if (micMeterActive) { stopMicMeter(); return; }
    if (!navigator.mediaDevices?.getUserMedia) {
      setToast("Local mic analyzer needs Chrome or Edge.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) throw new Error("Unsupported");
      const ctx = new AudioCtor();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      meterStreamRef.current = stream;
      meterCtxRef.current = ctx;
      setMicMeterActive(true);
      setMood("listening");
      setMicCountdown(5);

      const timeData = new Uint8Array(analyser.frequencyBinCount);
      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const started = window.performance.now();
      let peak = 0, bursts = 0, wasLoud = false, pitchAccum = 0, pitchSamples = 0;

      const tick = () => {
        const elapsed = window.performance.now() - started;
        setMicCountdown(Math.max(1, Math.ceil((4500 - elapsed) / 1000)));
        analyser.getByteTimeDomainData(timeData);
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < timeData.length; i++) {
          const n = (timeData[i] - 128) / 128;
          sum += n * n;
        }
        const norm = Math.min(1, Math.sqrt(sum / timeData.length) * 3.8);
        if (norm > peak) peak = norm;
        if (norm > 0.2 && !wasLoud) { bursts += 1; wasLoud = true; }
        else if (norm < 0.13) { wasLoud = false; }

        let maxBin = 0, maxVal = 0;
        for (let i = 2; i < freqData.length / 2; i++) {
          if (freqData[i] > maxVal) { maxVal = freqData[i]; maxBin = i; }
        }
        if (maxVal > 80) { pitchAccum += (maxBin * ctx.sampleRate) / analyser.fftSize; pitchSamples++; }

        const canvas = spectrumCanvasRef.current;
        if (canvas) {
          const g = canvas.getContext("2d");
          if (g) {
            g.fillStyle = "#FAF7EE";
            g.fillRect(0, 0, canvas.width, canvas.height);
            const bars = 32;
            const bw = canvas.width / bars;
            for (let b = 0; b < bars; b++) {
              const v = freqData[b * 2] / 255;
              const h = Math.max(6, v * (canvas.height - 14));
              g.fillStyle = b % 2 === 0 ? "#1E7CC5" : "#EBB538";
              g.fillRect(b * bw + 3, canvas.height - h - 4, bw - 6, h);
            }
          }
        }

        if (elapsed < 4500) {
          meterRafRef.current = window.requestAnimationFrame(tick);
        } else {
          stopMicMeter();
          const avgHz = pitchSamples ? pitchAccum / pitchSamples : 420;
          const res = interpretBarkSpectrum(peak, bursts, avgHz, activeDog.name);
          setMicReading(res);
          setMood(res.mood);
          playDogSound(res.mood === "bark" ? "woof" : "chime", sfxEnabled);
        }
      };
      meterRafRef.current = window.requestAnimationFrame(tick);
    } catch {
      stopMicMeter();
      setToast("Mic access blocked — tap any dog sound card below instead!");
    }
  }

  function handleSaveMemory(e: FormEvent) {
    e.preventDefault();
    if (!teachKey.trim() || !teachVal.trim()) return;
    if (activeDog.id === "rio") {
      setToast("Create your own dog in Meet your dog to teach custom memories.");
      return;
    }
    const memId = `tm-${msgCounter.current++}`;
    const updated: DogProfile = {
      ...activeDog,
      taughtMemories: [...activeDog.taughtMemories, { id: memId, trigger: teachKey.trim(), answer: teachVal.trim() }].slice(0, 20),
    };
    saveDogToKennel(updated);
    setKennel((curr) => curr.map((d) => (d.id === updated.id ? updated : d)));
    setTeachKey("");
    setTeachVal("");
    setShowTeach(false);
    setToast(`${activeDog.name} learned that memory!`);
    playDogSound("heart", sfxEnabled);
  }

  function quickReact(action: "boop" | "pet" | "ball" | "treat" | "game") {
    if (action === "boop") setBoops((b) => b + 1);
    if (action === "treat") setTreats((t) => t + 1);
    if (action === "game") {
      setActiveTab("chat");
      startCupGame();
      return;
    }
    const map = { boop: "Boop your nose!", pet: "Hug me!", ball: "Want to chase the tennis ball?", treat: "Want a cookie?" };
    sendQuestion(map[action], activeTab === "voice" || (activeTab === "call" && callState === "connected"));
  }

  async function downloadKeepsake() {
    const quote = [...messages].reverse().find((m) => m.speaker === "dog")?.text || activeDog.message || archetype.subtitle;
    try {
      const blob = await drawKeepsakeFromSvgElement(activeDog, quote, svgRef.current, { boops, treats, wins });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeDog.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-keepsake.png`;
      document.body.append(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setToast("Keepsake card downloaded!");
    } catch {
      setToast("Could not export keepsake card.");
    }
  }

  const allDogs = kennel.length ? [...kennel, RIO_PROFILE] : [RIO_PROFILE];
  const activeCat = PROMPT_CATEGORIES[categoryIndex];
  const shownCues = cueGroup === "All" ? DOG_SOUND_CUES : DOG_SOUND_CUES.filter((c) => c.group === cueGroup);
  const voiceTurns = messages.slice(-5).filter((m) => m.id > 1);

  return (
    <div className="dbm-site">
      <SiteNav active="talk" savedDogName={kennel[0]?.name ?? null} />

      <main className="studio-main" id="main">
        <div className="talk-topbar">
          <div className="talk-badge-local">
            <span aria-hidden="true" className="local-dot" />
            Private · On this device
          </div>

          <div aria-label="Talk studio mode" className="talk-mode-tabs" role="tablist">
            {[
              { id: "chat" as const, label: "Chat & Games" },
              { id: "call" as const, label: "Call Your Dog" },
              { id: "translator" as const, label: "Dog ⇄ Human" },
              { id: "voice" as const, label: "Voice Assistant" },
            ].map((t) => (
              <button aria-selected={activeTab === t.id} className={activeTab === t.id ? "is-on" : ""} key={t.id} onClick={() => setActiveTab(t.id)} role="tab" type="button">
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="studio-shell talk-shell">
          {/* LEFT LIVE CHARACTER STAGE */}
          <aside className="studio-stage" style={{ background: theme.bg, color: theme.ink }}>
            <div className="stage-top-row">
              <div className="dog-switcher">
                {allDogs.slice(0, 4).map((d) => (
                  <button className={activeDog.id === d.id ? "is-on" : ""} key={d.id} onClick={() => switchDog(d)} type="button">
                    {d.name}
                  </button>
                ))}
              </div>
              <button className="mini-pill" onClick={() => setSfxEnabled((s) => !s)} type="button">
                {sfxEnabled ? "SFX On" : "SFX Off"}
              </button>
            </div>

            <div className="stage-circle-wrap">
              <div className={`stage-ring-outer${isListening || isSpeaking || callState === "ringing" ? " is-pulsing" : ""}`} style={{ background: theme.ring }}>
                <div className="stage-ring-inner" style={{ background: theme.ringInner }}>
                  <button aria-label={`Boop ${activeDog.name}`} className="stage-dog-btn" onClick={() => quickReact("boop")} type="button">
                    <CustomDogAvatar appearance={activeDog.appearance} className="stage-dog-svg" mood={mood} name={activeDog.name} svgRef={svgRef} />
                  </button>
                </div>
              </div>
              <TennisBall className="stage-ball" variant="yellow" />
            </div>

            <div className="mood-row">
              <span className="mood-pill">{MOOD_LABELS[mood]}</span>
              {(isListening || isSpeaking || micMeterActive) && (
                <span aria-hidden="true" className="wave-bars"><i /><i /><i /><i /><i /></span>
              )}
            </div>

            <div className="stage-meta-card">
              <div>
                <strong>{activeDog.name}</strong>
                <span>{archetype.title}</span>
              </div>
              <Link className="mini-link" href="/meet">{kennel.length ? "Edit" : "Build"} →</Link>
            </div>

            {/* Session bond counters */}
            <div className="bond-stats-row">
              <div><strong>{boops}</strong><span>Boops</span></div>
              <div><strong>{treats}</strong><span>Treats</span></div>
              <div><strong>{wins}</strong><span>Wins</span></div>
            </div>

            <div className="stage-quick-bar">
              <button onClick={() => quickReact("boop")} type="button">Boop</button>
              <button onClick={() => quickReact("pet")} type="button">Hug</button>
              <button onClick={() => quickReact("ball")} type="button">Ball</button>
              <button onClick={() => quickReact("treat")} type="button">Treat</button>
              <button onClick={() => quickReact("game")} type="button">Cups</button>
            </div>

            <div className="stage-voice-row">
              <span className="voice-chip-info">{VOICE_PRESETS[activeDog.voiceStyle].label}</span>
              <button className="mini-pill" onClick={downloadKeepsake} type="button">↓ Card PNG</button>
            </div>
          </aside>

          {/* RIGHT PANEL */}
          <section className="studio-panel talk-panel">
            {/* ============== TAB 1: CHAT & INTERACTIVE GAMES ============== */}
            {activeTab === "chat" && (
              <div className="chat-studio">
                <div className="chat-header-line">
                  <div>
                    <p className="studio-eyebrow">LOCAL CONVERSATION</p>
                    <h1>Talk with {activeDog.name}</h1>
                  </div>
                  <div className="chat-head-actions">
                    {activeDog.id !== "rio" && (
                      <button className="mini-pill" onClick={() => setShowTeach((v) => !v)} type="button">
                        {showTeach ? "Close" : "+ Teach Memory"}
                      </button>
                    )}
                    <button className="mini-pill" onClick={clearConversation} type="button">Reset</button>
                  </div>
                </div>

                {/* Interactive Activity Bar */}
                <div className="activity-bar">
                  <button onClick={startCupGame} type="button">Hide the Treat</button>
                  <button onClick={playFetch} type="button">Throw Fetch</button>
                  <button onClick={() => setShowMoodCheck((v) => !v)} type="button">Mood Check</button>
                  <button onClick={drawFortune} type="button">Dog Fortune</button>
                </div>

                {showMoodCheck && (
                  <div className="mood-check-bar">
                    <span>How&apos;s your day?</span>
                    <button onClick={() => { setShowMoodCheck(false); sendQuestion("I had a really good happy day!"); }} type="button">Good day</button>
                    <button onClick={() => { setShowMoodCheck(false); sendQuestion("I had a really rough day"); }} type="button">Long day</button>
                    <button onClick={() => { setShowMoodCheck(false); sendQuestion("Tell me a dog joke!"); }} type="button">Need a laugh</button>
                  </div>
                )}

                {showTeach && (
                  <form className="teach-inline" onSubmit={handleSaveMemory}>
                    <input maxLength={60} onChange={(e) => setTeachKey(e.target.value)} placeholder="Keyword (e.g. beach, park)" value={teachKey} />
                    <input maxLength={180} onChange={(e) => setTeachVal(e.target.value)} placeholder={`${activeDog.name} replies...`} value={teachVal} />
                    <button className="dbm-pill-cta" type="submit">Save</button>
                  </form>
                )}

                <div aria-live="polite" className="talk-log" ref={chatScrollRef} role="log">
                  {messages.map((m) => (
                    <div className={`talk-msg tm-${m.speaker}`} key={m.id}>
                      <div className="talk-bubble">
                        {m.speaker === "dog" && m.barkLine && <span className="bark-tag">{m.barkLine}</span>}
                        <p>{m.text}</p>
                        {m.game?.type === "cups-3" && !m.game.resolved && (
                          <div className="cups-grid">
                            {["Left cup", "Middle cup", "Right cup"].map((lbl, idx) => (
                              <button key={lbl} onClick={() => pickCup(m.id, idx, m.game!.winningCup)} type="button">
                                {lbl}
                              </button>
                            ))}
                          </div>
                        )}
                        <div className="msg-foot">
                          <small>{m.time}</small>
                          {m.speaker === "dog" && (
                            <button className="speak-chip" onClick={() => (isSpeaking ? stopDogSpeech() : speakText(m.text))} type="button">
                              {isSpeaking ? "■ Stop" : "◖ Read aloud"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {isThinking && (
                    <div className="talk-msg tm-dog"><div className="talk-bubble"><span className="dot-bounce"><i /><i /><i /></span></div></div>
                  )}
                </div>

                {followUps.length > 0 && (
                  <div className="followup-row">
                    <span>Follow up</span>
                    {followUps.map((f) => (
                      <button key={f} onClick={() => sendQuestion(f)} type="button">{f}</button>
                    ))}
                  </div>
                )}

                <div className="prompt-bank">
                  <div className="cat-tabs" role="tablist">
                    {PROMPT_CATEGORIES.map((cat, idx) => (
                      <button className={idx === categoryIndex ? "is-on" : ""} key={cat.id} onClick={() => setCategoryIndex(idx)} role="tab" type="button">
                        {cat.label}
                      </button>
                    ))}
                  </div>
                  <div className="prompt-chips">
                    {activeCat.prompts.map((p) => (
                      <button className="q-pill" key={p} onClick={() => sendQuestion(p)} type="button">{p}</button>
                    ))}
                  </div>
                </div>

                <form className="talk-composer" onSubmit={(e) => { e.preventDefault(); sendQuestion(input); }}>
                  <input maxLength={240} onChange={(e) => setInput(e.target.value)} placeholder={`Ask ${activeDog.name} anything — or say "My name is..."`} value={input} />
                  <button aria-label={isListening ? "Stop" : "Speak"} className={`mic-btn${isListening ? " is-live" : ""}`} onClick={() => startVoiceListening(false)} type="button">
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      <rect fill="none" height="11" rx="3" stroke="currentColor" strokeWidth="2.2" width="6" x="9" y="3" />
                      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.2" />
                    </svg>
                  </button>
                  <button className="dbm-pill-cta send-pill" disabled={!input.trim() || isThinking} type="submit">Ask</button>
                </form>
                {liveTranscript && <p className="live-heard">Heard: “{liveTranscript}”</p>}
              </div>
            )}

            {/* ============== TAB 2: CALL YOUR DOG ============== */}
            {activeTab === "call" && (
              <div className="call-studio">
                <p className="studio-eyebrow">VOICE CALL</p>
                <h1>Call {activeDog.name}</h1>

                <div className="call-screen" style={{ background: theme.bg }}>
                  <div className="call-status-bar">
                    <span className="call-status-pill">
                      {callState === "idle" && "Ready to ring"}
                      {callState === "connecting" && "Connecting…"}
                      {callState === "ringing" && `Ringing ${activeDog.name}…`}
                      {callState === "connected" && `Live · ${fmt(callSeconds)}`}
                      {callState === "ended" && `Ended · ${fmt(callSeconds)}`}
                    </span>
                    {callState === "connected" && (
                      <button className="call-log-toggle" onClick={() => setShowCallLog((v) => !v)} type="button">
                        {showCallLog ? "Hide log" : "Transcript"}
                      </button>
                    )}
                  </div>

                  <div className={`call-avatar-orb${callState === "ringing" || isSpeaking || isListening ? " is-ringing" : ""}`}>
                    <CustomDogAvatar appearance={activeDog.appearance} mood={mood} name={activeDog.name} />
                  </div>

                  <p className="call-subtitle">
                    {callCaption || `Start a voice call with ${activeDog.name} and talk back and forth.`}
                  </p>
                  {liveTranscript && <span className="call-you-tag">You: “{liveTranscript}”</span>}

                  {callState === "ended" && (
                    <div className="call-summary">
                      <div><strong>{fmt(callSeconds)}</strong><span>Duration</span></div>
                      <div><strong>{callTurns}</strong><span>Replies</span></div>
                      <div><strong>{callTreats}</strong><span>Treats</span></div>
                    </div>
                  )}

                  {callState === "connected" && (
                    <div className="call-mini-actions">
                      <button onClick={() => callAction("boop")} type="button">Boop nose</button>
                      <button onClick={() => callAction("treat")} type="button">Toss treat</button>
                      <button onClick={() => callAction("ball")} type="button">Throw ball</button>
                    </div>
                  )}

                  <div className="call-controls">
                    {callState === "idle" || callState === "ended" ? (
                      <button className="call-btn-start" onClick={startCall} type="button">
                        <svg aria-hidden="true" viewBox="0 0 24 24">
                          <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" fill="currentColor" />
                        </svg>
                        <span>{callState === "ended" ? "Call again" : `Call ${activeDog.name}`}</span>
                      </button>
                    ) : (
                      <>
                        <button className={`call-round${callMuted ? " is-muted" : ""}`} onClick={() => setCallMuted((m) => !m)} type="button">
                          {callMuted ? "Unmute" : "Mute"}
                        </button>
                        <button className={`call-round call-talk${isListening ? " is-live" : ""}`} disabled={callState !== "connected" || callMuted} onClick={() => startVoiceListening(false)} type="button">
                          {isListening ? "Listening…" : "Speak"}
                        </button>
                        <button className="call-round call-end" onClick={endCall} type="button">End</button>
                      </>
                    )}
                  </div>
                </div>

                {showCallLog && callLog.length > 0 && (
                  <div className="call-transcript-box">
                    {callLog.map((row, idx) => (
                      <p className={`ct-${row.who}`} key={idx}><strong>{row.who === "you" ? "You" : activeDog.name}:</strong> {row.text}</p>
                    ))}
                  </div>
                )}

                <div className="call-pace-row">
                  <div className="voice-toggles">
                    <label className="pin-check"><input checked={autoSpeak} onChange={(e) => setAutoSpeak(e.target.checked)} type="checkbox" /><span>Auto-speak replies</span></label>
                    <label className="pin-check"><input checked={handsFree} onChange={(e) => setHandsFree(e.target.checked)} type="checkbox" /><span>Continuous listening</span></label>
                  </div>
                  <div className="pace-pills">
                    {[
                      { label: "Calm", rate: 0.85 },
                      { label: "Normal", rate: 1.0 },
                      { label: "Zoomie", rate: 1.2 },
                    ].map((p) => (
                      <button className={Math.abs(voiceRate - p.rate) < 0.05 ? "is-on" : ""} key={p.label} onClick={() => setVoiceRate(p.rate)} type="button">
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ============== TAB 3: DOG ⇄ HUMAN TRANSLATOR ============== */}
            {activeTab === "translator" && (
              <div className="translator-studio">
                <div className="chat-header-line">
                  <div>
                    <p className="studio-eyebrow">PLAYFUL TRANSLATOR</p>
                    <h1>Dog ⇄ Human</h1>
                  </div>
                  <p className="chat-disclaimer">Imagined word-by-word ear filter &amp; real body-language tips — runs privately in your browser.</p>
                </div>

                <div className="trans-toggle" role="tablist">
                  <button className={transMode === "h2d" ? "is-on" : ""} onClick={() => setTransMode("h2d")} role="tab" type="button">Human → Dog</button>
                  <button className={transMode === "d2h" ? "is-on" : ""} onClick={() => setTransMode("d2h")} role="tab" type="button">Dog → Human</button>
                </div>

                {transMode === "h2d" ? (
                  <div className="trans-panel">
                    <label className="dbm-field" htmlFor="h2d-text">
                      <span>Say or type a phrase for {activeDog.name}</span>
                      <textarea id="h2d-text" maxLength={240} onChange={(e) => setH2dInput(e.target.value)} rows={3} value={h2dInput} />
                    </label>
                    <div className="chip-grid">
                      {TRANSLATOR_PRESETS.map((p) => (
                        <button className="suggest-chip" key={p} onClick={() => { setH2dInput(p); runHumanToDog(p); }} type="button">{p}</button>
                      ))}
                    </div>
                    <div className="trans-action-row">
                      <button className="dbm-pill-cta" onClick={() => runHumanToDog()} type="button">Translate &amp; Bark</button>
                      <button className={`mini-pill${isListening ? " is-live-pill" : ""}`} onClick={() => startVoiceListening(true)} type="button">
                        {isListening ? "● Listening…" : "Speak phrase"}
                      </button>
                      {h2dResult && (
                        <>
                          <button className="mini-pill" onClick={() => playBarkSequence(h2dResult.barkCount, activeDog.voiceStyle, true, voicePitch)} type="button">Replay bark</button>
                          <button className="mini-pill" onClick={() => void copyTranslation()} type="button">Copy</button>
                        </>
                      )}
                    </div>

                    {h2dResult && (
                      <div className="trans-result-card">
                        <div className="attention-bar-wrap">
                          <div className="attention-bar-head">
                            <span className="trans-res-tag">Attention level</span>
                            <strong>{h2dResult.attentionPct}%</strong>
                          </div>
                          <div className="attention-track">
                            <span style={{ width: `${h2dResult.attentionPct}%` }} />
                          </div>
                        </div>

                        <div className="trans-stats-grid">
                          <div><strong>{h2dResult.wagRpm}</strong><span>Wag RPM</span></div>
                          <div><strong>{h2dResult.barkCount}×</strong><span>Barks</span></div>
                          <div><strong>{h2dResult.tokens.filter((t) => t.kind === "magic").length}</strong><span>Magic words</span></div>
                        </div>

                        <span className="trans-res-tag">Word-by-word ear filter</span>
                        <div className="token-strip">
                          {h2dResult.tokens.map((t, i) => (
                            <span className={`tok tok-${t.kind}`} key={`${t.raw}-${i}`}>
                              <small>{t.raw}</small>
                              <strong>{t.heard}</strong>
                            </span>
                          ))}
                        </div>

                        <div className="trans-bark-strip">
                          <strong>{h2dResult.earReaction}:</strong>
                          <span>{h2dResult.barkSequence}</span>
                        </div>
                        <p className="trans-note">{h2dResult.note}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="trans-panel">
                    <div className="mic-meter-card">
                      <div>
                        <strong>Live sound spectrum (4.5s local)</strong>
                        <span>Analyzes loudness, bursts &amp; pitch in your browser — never uploaded.</span>
                      </div>
                      <button className="dbm-pill-cta" onClick={() => void toggleMicBarkListener()} type="button">
                        {micMeterActive ? `Listening ${micCountdown}s…` : "Analyze sound"}
                      </button>
                    </div>

                    <canvas className={`spectrum-canvas${micMeterActive ? " is-on" : ""}`} height={96} ref={spectrumCanvasRef} width={560} />

                    {micReading && (
                      <div className="trans-result-card">
                        <span className="trans-res-tag">{micReading.label}</span>
                        <p className="trans-big-quote">{micReading.translation}</p>
                        <p className="trans-note">{micReading.detail}</p>
                      </div>
                    )}

                    <div className="cat-tabs">
                      {(["All", "Play", "Food", "Feelings", "Alerts"] as const).map((g) => (
                        <button className={cueGroup === g ? "is-on" : ""} key={g} onClick={() => setCueGroup(g)} type="button">{g}</button>
                      ))}
                    </div>

                    <div className="cue-grid">
                      {shownCues.map((cue) => (
                        <button className={`cue-card${selectedCue?.id === cue.id ? " is-on" : ""}`} key={cue.id} onClick={() => pickSoundCue(cue)} type="button">
                          <span className="cue-sound">{cue.soundLabel}</span>
                          <strong>{cue.label}</strong>
                          <small>{cue.group}</small>
                        </button>
                      ))}
                    </div>

                    {selectedCue && (
                      <div className="trans-result-card">
                        <span className="trans-res-tag">{selectedCue.group} · {selectedCue.label}</span>
                        <p className="trans-big-quote">“{selectedCue.translation}”</p>
                        <p className="trans-note"><strong>Body language:</strong> {selectedCue.bodyLanguage}</p>
                        <p className="trans-note"><strong>What helps:</strong> {selectedCue.tip}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ============== TAB 4: VOICE ASSISTANT ============== */}
            {activeTab === "voice" && (
              <div className="voice-studio">
                <p className="studio-eyebrow">VOICE ASSISTANT</p>
                <h1>Speak to {activeDog.name}</h1>
                <p className="voice-sub">
                  Tap the microphone, speak naturally, and tune {activeDog.name}&apos;s voice live right below. Best in Chrome or Edge.
                </p>

                <button
                  aria-label={isListening ? "Stop listening" : "Tap to speak"}
                  className={`big-mic-orb${isListening ? " is-listening" : ""}${isSpeaking ? " is-speaking" : ""}`}
                  onClick={() => startVoiceListening(false)}
                  type="button"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <rect fill="currentColor" height="11.5" rx="3" width="6" x="9" y="2.5" />
                    <path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.2" />
                  </svg>
                  <span>{isListening ? "Listening…" : isSpeaking ? "Speaking…" : "Tap to speak"}</span>
                </button>

                <div className="voice-toggles">
                  <label className="pin-check"><input checked={autoSpeak} onChange={(e) => setAutoSpeak(e.target.checked)} type="checkbox" /><span>Read replies aloud</span></label>
                  <label className="pin-check"><input checked={handsFree} onChange={(e) => setHandsFree(e.target.checked)} type="checkbox" /><span>Keep listening after reply</span></label>
                </div>

                {/* Live Voice Tuner right inside Voice Assistant */}
                <div className="voice-tuner">
                  <label htmlFor="va-pitch">
                    <span>Pitch <strong>{voicePitch.toFixed(2)}×</strong></span>
                    <input id="va-pitch" max={1.65} min={0.65} onChange={(e) => setVoicePitch(Number(e.target.value))} step={0.05} type="range" value={voicePitch} />
                  </label>
                  <label htmlFor="va-rate">
                    <span>Speed <strong>{voiceRate.toFixed(2)}×</strong></span>
                    <input id="va-rate" max={1.35} min={0.75} onChange={(e) => setVoiceRate(Number(e.target.value))} step={0.05} type="range" value={voiceRate} />
                  </label>
                </div>

                {liveTranscript && <div className="voice-transcript"><strong>You:</strong> “{liveTranscript}”</div>}

                {messages.length > 0 && (
                  <div className="voice-last-reply">
                    <span>{activeDog.name} says</span>
                    <p>“{messages[messages.length - 1].text}”</p>
                    <button className="mini-pill" onClick={() => (isSpeaking ? stopDogSpeech() : speakText(messages[messages.length - 1].text))} type="button">
                      {isSpeaking ? "■ Stop" : "◖ Replay voice"}
                    </button>
                  </div>
                )}

                {voiceTurns.length > 0 && (
                  <div className="voice-history">
                    <span className="builder-label">Recent turns</span>
                    {voiceTurns.map((m) => (
                      <div className="vh-row" key={m.id}>
                        <strong>{m.speaker === "you" ? "You" : activeDog.name}:</strong>
                        <span>{m.text}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="voice-quick-prompts">
                  <span className="builder-label">Try saying</span>
                  <div className="prompt-chips">
                    {["Who is a good dog?", "Tell me a dog joke!", "Do you know how much I love you?", "Give me some dog wisdom"].map((q) => (
                      <button className="q-pill" key={q} onClick={() => sendQuestion(q, true)} type="button">“{q}”</button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      {toast && <div aria-live="polite" className="dbm-toast" role="status">{toast}</div>}
    </div>
  );
}
