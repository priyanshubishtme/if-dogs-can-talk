"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { CustomDogAvatar } from "@/app/components/dog-characters";
import { SiteNav } from "@/app/components/site-nav";
import { playDogSound, speakAsDog, stopDogSpeech } from "@/app/lib/dog-audio";
import { extractUserName, replyToDogQuestion } from "@/app/lib/dog-brain";
import {
  BACKDROP_THEMES,
  RIO_PROFILE,
  getDogArchetype,
  loadKennel,
  loadSavedProfile,
  saveDogToKennel,
  setActiveDogId,
  type DogMood,
  type DogProfile,
  type Presence,
} from "@/app/lib/dog-types";
import { drawKeepsakeFromSvgElement } from "@/app/lib/illustrate-image";

type SetupId = "memories" | "evening" | "walk" | "comfort" | "mischief" | "letter" | "wonder";

type ChatEntry = {
  id: number;
  speaker: "you" | "dog";
  text: string;
  time: string;
  whisper?: string;
  mood?: DogMood;
};

type SetupConfig = {
  id: SetupId;
  label: string;
  caption: string;
  opening: (dog: DogProfile, presence: Presence) => string;
  whisper: string;
  prompts: (presence: Presence) => string[];
};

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

const SETUPS: SetupConfig[] = [
  {
    id: "memories",
    label: "Good memories",
    caption: "Ordinary days, warm sunbeams & small things worth keeping.",
    whisper: "Remembered softly",
    opening: (dog, presence) => {
      if (dog.id === "rio") {
        return presence === "memory"
          ? "If we sat back in that warm rooftop sun for a minute… I think we'd talk about the slow walks, the tiny cookie missions, and how safe you made a small stray puppy feel."
          : "Pull up a warm spot on the rooftop with me. Tell me which ordinary day of ours you'd like to talk about first.";
      }
      const line = dog.message?.trim();
      if (presence === "memory") {
        return line
          ? `If you could hold onto one quiet sentence from me, it would be this: “${line}” Ask me about the little days we shared.`
          : `If we paused for a quiet minute together, I'd tell you how much every ordinary day with you meant — the walks, the patience, the warmth.`;
      }
      return `Hey, my person. Pick one of our favorite moments — or tell me something you never want us to forget.`;
    },
    prompts: (presence) =>
      presence === "memory"
        ? [
            "What little days do you remember?",
            "Why did you follow me?",
            "What made you happiest?",
            "How should I remember you?",
            "Do you know how much I love you?",
            "What is your favorite spot?",
            "Tell me about when we met",
            "Write me a short letter",
          ]
        : [
            "Tell me about when we met",
            "What is your favorite spot?",
            "What made you happiest?",
            "Do you know how much I love you?",
            "What do I mean to you?",
            "Describe yourself in three words",
            "Write me a short letter",
            "Give me some dog wisdom",
          ],
  },
  {
    id: "evening",
    label: "Quiet evening",
    caption: "No hurry. Just resting near the end of the day.",
    whisper: "Soft breath beside you",
    opening: (dog, presence) =>
      presence === "memory"
        ? `Evenings always feel a little quieter when you remember someone you loved. Imagine ${dog.name} curled softly by your chair — no rush, just gentle company.`
        : `The light is getting soft and the house is finally quiet. I'm right beside your knee — how was your day, honestly?`,
    prompts: () => [
      "What are you thinking about?",
      "What do you dream about?",
      "Tell me a bedtime story",
      "Give me some dog wisdom",
      "Describe yourself in three words",
      "Hug me!",
      "How are you feeling right now?",
      "Are you proud of me?",
    ],
  },
  {
    id: "walk",
    label: "Morning walk",
    caption: "Slow corners, cool wind, checking back three times.",
    whisper: "Unrushed footsteps",
    opening: (dog, presence) =>
      presence === "memory"
        ? `On our best walks I never cared where we were going — only that your footsteps stayed close behind mine.${dog.favorite ? ` Especially with ${dog.favorite.toLowerCase()}.` : ""}`
        : `Wind feels good today. Every corner has a fresh story — thank you for letting me read it slowly with you.`,
    prompts: () => [
      "Why do you follow me everywhere?",
      "What is the best smell?",
      "Walk or nap right now?",
      "What do you do when I leave?",
      "How are you feeling right now?",
      "What made you happiest?",
      "Want to chase the tennis ball?",
      "Tell me about when we met",
    ],
  },
  {
    id: "comfort",
    label: "If today was heavy",
    caption: "No fixing needed — just sitting close.",
    whisper: "Right here beside you",
    opening: (dog, presence) =>
      presence === "memory"
        ? `On heavy days, remember how simply ${dog.name} stayed near you — no advice, no noise, just quiet loyalty and soft ears.`
        : `You don't have to explain anything to me. I don't know the names of your worries — I only know how to fold myself right next to you until the room feels lighter.`,
    prompts: () => [
      "I had a really rough day",
      "I miss you today",
      "Am I a good human?",
      "Are you proud of me?",
      "How should I remember you?",
      "Give me some dog wisdom",
      "Write me a short letter",
      "Hug me!",
    ],
  },
  {
    id: "mischief",
    label: "Tiny mischief",
    caption: "Cookies, socks & looking entirely innocent.",
    whisper: "Innocent eyes",
    opening: (dog, presence) => {
      if (dog.id === "rio") {
        return "Okay, between us — the quiet cookie operations were always my favorite. And if I chewed something I shouldn't have, I definitely looked innocent right after.";
      }
      return presence === "memory"
        ? `The funniest parts always stay bright too — ${dog.quirk ? dog.quirk.toLowerCase() : "stealing snacks and giving the best guilty puppy eyes"}.`
        : `I heard something crinkle in the kitchen. Pure coincidence that I'm standing right behind you.`;
    },
    prompts: (presence) =>
      presence === "memory"
        ? [
            "What was our kind of mischief?",
            "Why do you stare when I eat?",
            "Where did my sock go?",
            "Tell me a dog joke!",
            "Want a cookie?",
            "Boop your nose!",
            "Time for a bath!",
            "What is your superpower?",
          ]
        : [
            "Want a cookie?",
            "Where did my sock go?",
            "Why do you stare when I eat?",
            "Tell me a dog joke!",
            "Boop your nose!",
            "Give me your paw!",
            "Time for a bath!",
            "What is your superpower?",
          ],
  },
  {
    id: "letter",
    label: "A letter for today",
    caption: "A small note written softly in their imagined voice.",
    whisper: "Kept on paper",
    opening: (dog, presence) => {
      const core = dog.message?.trim()
        ? `“${dog.message.trim()}”`
        : "“Thank you for giving me a warm spot in your ordinary days.”";
      return presence === "memory"
        ? `If a little postcard arrived from those sunny months together, it might simply read: ${core} Go gently today.`
        : `If I could borrow a pen for one quiet minute, I'd write: ${core} Also, I still think you're my favorite person.`;
    },
    prompts: () => [
      "Write me a short letter",
      "What made you happiest?",
      "What do I mean to you?",
      "How should I remember you?",
      "Are you proud of me?",
      "Do you know how much I love you?",
      "Give me some dog wisdom",
      "What little days do you remember?",
    ],
  },
  {
    id: "wonder",
    label: "Small questions",
    caption: "Curious things we've all wondered about dogs.",
    whisper: "Head tilted 45°",
    opening: () =>
      "Ask the small silly or tender things you always wondered — why ears tilt, what dogs dream about, or what the rain smells like to a puppy.",
    prompts: () => [
      "What do you dream about?",
      "Why do you tilt your head?",
      "What is the best smell?",
      "What is your superpower?",
      "Why do you follow me everywhere?",
      "What do you do when I leave?",
      "Why do you stare when I eat?",
      "Describe yourself in three words",
    ],
  },
];

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function adaptReplyForPresence(text: string, presence: Presence, dogName: string): string {
  if (presence !== "memory") return text;
  return text
    .replace(/\bright now\b/gi, "in that quiet moment")
    .replace(/\bI'm right behind you\b/gi, "I'd still be right by your heel")
    .replace(/\bPlease stay within two feet of me at all times\./gi, `${dogName} always loved staying close beside you.`);
}

export function TalkStudio() {
  const [kennel, setKennel] = useState<DogProfile[]>([]);
  const [activeDogId, setLocalActiveId] = useState<string>("rio");
  const [presenceOverride, setPresenceOverride] = useState<Presence | null>(null);
  const [setupId, setSetupId] = useState<SetupId>("memories");
  const [promptPage, setPromptPage] = useState(0);
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [userName, setUserName] = useState<string | undefined>(undefined);
  const [input, setInput] = useState("");
  const [mood, setMood] = useState<DogMood>("comfort");
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoRead, setAutoRead] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [showTeach, setShowTeach] = useState(false);
  const [teachKey, setTeachKey] = useState("");
  const [teachVal, setTeachVal] = useState("");
  const [toast, setToast] = useState("");

  const svgRef = useRef<SVGSVGElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const recRef = useRef<BrowserSpeechRecognition | null>(null);
  const msgCounter = useRef(1);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeDog: DogProfile = kennel.find((d) => d.id === activeDogId) ?? RIO_PROFILE;
  const effectivePresence: Presence = presenceOverride ?? activeDog.presence;
  const activeSetup = SETUPS.find((s) => s.id === setupId) ?? SETUPS[0];
  const theme = BACKDROP_THEMES[activeDog.appearance.backdrop] ?? BACKDROP_THEMES.dusk;
  const archetype = getDogArchetype(activeDog.personality);
  const isRioSelected = activeDog.id === "rio";

  function openSetup(dog: DogProfile, nextSetupId: SetupId, presence: Presence, playChime = false) {
    const cfg = SETUPS.find((s) => s.id === nextSetupId) ?? SETUPS[0];
    stopDogSpeech();
    setIsSpeaking(false);
    setSetupId(nextSetupId);
    setPromptPage(0);
    setFollowUps([]);
    setMood(nextSetupId === "mischief" ? "mischief" : nextSetupId === "comfort" ? "comfort" : nextSetupId === "walk" ? "happy" : "love");
    setMessages([
      {
        id: msgCounter.current++,
        speaker: "dog",
        text: cfg.opening(dog, presence),
        time: nowTime(),
        whisper: cfg.whisper,
        mood: "comfort",
      },
    ]);
    if (playChime) playDogSound("chime", true);
  }

  useEffect(() => {
    const id = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const loadedKennel = loadKennel();
      setKennel(loadedKennel);
      const activeSaved = loadSavedProfile();
      const wantsRio = params.get("dog") === "rio";
      const chosen = !wantsRio && activeSaved ? activeSaved : RIO_PROFILE;
      setLocalActiveId(chosen.id);
      setPresenceOverride(null);
      const startSetup: SetupId = chosen.presence === "memory" ? "memories" : "evening";
      openSetup(chosen, startSetup, chosen.presence, false);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => () => {
    recRef.current?.abort();
    stopDogSpeech();
  }, []);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    };
  }, [photoPreviewUrl]);

  function switchDog(dog: DogProfile) {
    setLocalActiveId(dog.id);
    setPresenceOverride(null);
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
      setPhotoPreviewUrl(null);
    }
    if (dog.id !== "rio") setActiveDogId(dog.id);
    const startSetup: SetupId = dog.presence === "memory" ? "memories" : "evening";
    openSetup(dog, startSetup, dog.presence, true);
  }

  function changePresence(next: Presence) {
    setPresenceOverride(next);
    const nextSetup: SetupId = next === "memory" && setupId === "walk" ? "memories" : setupId;
    openSetup(activeDog, nextSetup, next, false);
  }

  function speakText(text: string, allowToggle = true) {
    if (allowToggle && isSpeaking) {
      stopDogSpeech();
      setIsSpeaking(false);
      return;
    }
    stopDogSpeech();
    setIsSpeaking(true);
    setMood("speaking");
    speakAsDog(text, activeDog.voiceStyle, {
      pitch: activeDog.voicePitch,
      rate: activeDog.voiceRate,
      onEnd: () => {
        setIsSpeaking(false);
        setMood("happy");
      },
      onError: () => {
        setIsSpeaking(false);
        setMood("idle");
        setToast("Voice playback isn't available in this browser.");
      },
    });
  }

  async function copyLine(text: string) {
    try {
      await navigator.clipboard.writeText(`“${text}” — ${activeDog.name}`);
      setToast("Line copied.");
    } catch {
      setToast("Could not copy — select the text manually.");
    }
  }

  function downloadTranscript() {
    const lines = [
      `If ${activeDog.name} Could Talk — ${activeSetup.label}`,
      effectivePresence === "memory" ? "Mode: In memory (imagined gently)" : "Mode: Here with me",
      "----------------------------------------",
      ...messages.map((m) => `[${m.time}] ${m.speaker === "you" ? "You" : activeDog.name}: ${m.text}`),
    ];
    const blob = new Blob([lines.join("\n\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeDog.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-conversation.txt`;
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setToast("Saved conversation note.");
  }

  function startDictation() {
    if (isListening) {
      recRef.current?.abort();
      recRef.current = null;
      setIsListening(false);
      return;
    }
    const win = window as SpeechWin;
    const Recognition = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!Recognition) {
      setToast("Voice dictation needs Chrome or Edge — you can type or tap any prompt.");
      return;
    }
    stopDogSpeech();
    const rec = new Recognition();
    rec.lang = navigator.language || "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const text = event.results[event.resultIndex]?.[0]?.transcript?.trim();
      recRef.current = null;
      setIsListening(false);
      if (text) sendMessage(text);
    };
    rec.onerror = () => {
      recRef.current = null;
      setIsListening(false);
      setToast("Couldn't catch that — check microphone permission.");
    };
    rec.onend = () => {
      if (recRef.current === rec) recRef.current = null;
      setIsListening(false);
    };
    try {
      setIsListening(true);
      recRef.current = rec;
      rec.start();
    } catch {
      setIsListening(false);
    }
  }

  function sendMessage(rawText: string) {
    const clean = rawText.trim();
    if (!clean || isThinking) return;

    const detected = extractUserName(clean);
    if (detected) setUserName(detected);

    setMessages((curr) => [...curr, { id: msgCounter.current++, speaker: "you", text: clean, time: nowTime() }]);
    setInput("");
    setIsThinking(true);
    setMood("thinking");

    const priorDogTexts = messages.filter((m) => m.speaker === "dog").slice(-8).map((m) => m.text);
    const profiledDog: DogProfile = { ...activeDog, presence: effectivePresence };

    window.setTimeout(() => {
      const reply = replyToDogQuestion(profiledDog, clean, {
        userName: detected ?? userName,
        priorDogTexts,
        turnCount: messages.length,
      });
      const finalText = adaptReplyForPresence(reply.text, effectivePresence, activeDog.name);
      setMessages((curr) => [
        ...curr,
        {
          id: msgCounter.current++,
          speaker: "dog",
          text: finalText,
          time: nowTime(),
          whisper: effectivePresence === "memory" ? "Imagined from memory" : reply.barkLine,
          mood: reply.mood,
        },
      ]);
      setFollowUps((reply.followUps ?? []).slice(0, 2));
      setMood(reply.mood);
      setIsThinking(false);
      playDogSound(reply.soundCue === "pickup" ? "chime" : reply.soundCue, true, activeDog.voicePitch / 1.15);
      if (autoRead) speakText(finalText, false);
    }, 360);
  }

  function handlePhotoPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setToast("Please pick an image file.");
      return;
    }
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoPreviewUrl(URL.createObjectURL(file));
    setToast("Photo added locally for this visit — never uploaded.");
    e.target.value = "";
  }

  function handleSaveMemory(e: FormEvent) {
    e.preventDefault();
    if (!teachKey.trim() || !teachVal.trim()) return;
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
    setToast(`Saved a memory for ${activeDog.name}.`);
    playDogSound("heart", true);
  }

  async function downloadCard() {
    const quote =
      [...messages].reverse().find((m) => m.speaker === "dog")?.text ||
      activeDog.message ||
      archetype.subtitle;
    try {
      const blob = await drawKeepsakeFromSvgElement({ ...activeDog, presence: effectivePresence }, quote, svgRef.current);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeDog.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-card.png`;
      document.body.append(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setToast("Keepsake card downloaded.");
    } catch {
      setToast("Could not export card PNG.");
    }
  }

  const allDogs = kennel.length ? [...kennel, RIO_PROFILE] : [RIO_PROFILE];
  const allSetupPrompts = activeSetup.prompts(effectivePresence);
  const totalPages = Math.max(1, Math.ceil(allSetupPrompts.length / 4));
  const shownPrompts = allSetupPrompts.slice((promptPage % totalPages) * 4, (promptPage % totalPages) * 4 + 4);

  return (
    <div className="dbm-site">
      <SiteNav active="talk" savedDogName={kennel[0]?.name ?? null} />

      <main className="tk-page" id="main">
        {/* Quiet top bar */}
        <div className="tk-topbar">
          <p className="tk-eyebrow">
            <span aria-hidden="true" className="local-dot" />
            {effectivePresence === "memory"
              ? "Imagined gently from memories"
              : "Imagined words from your companion"}
          </p>

          {allDogs.length > 1 && (
            <div aria-label="Choose dog" className="tk-dog-switcher">
              {allDogs.slice(0, 5).map((d) => (
                <button
                  className={activeDog.id === d.id ? "is-on" : ""}
                  key={d.id}
                  onClick={() => switchDog(d)}
                  type="button"
                >
                  {d.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="tk-grid">
          {/* LEFT: Keepsake Photo / Portrait Card */}
          <aside className="tk-card">
            <div className="tk-photo-frame" style={{ background: photoPreviewUrl || isRioSelected ? "#f6f0e3" : theme.bg }}>
              {photoPreviewUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img alt={`Local photo of ${activeDog.name}`} className="tk-uploaded-photo" src={photoPreviewUrl} />
              ) : isRioSelected ? (
                <Image
                  alt="Stylized illustrated portrait of Rio"
                  className="tk-rio-photo"
                  height={480}
                  src="/assets/illustrated/rio-puppy-portrait.webp"
                  unoptimized
                  width={640}
                />
              ) : (
                <div className="tk-avatar-wrap">
                  <CustomDogAvatar appearance={activeDog.appearance} className="tk-avatar-svg" mood={mood} name={activeDog.name} svgRef={svgRef} />
                </div>
              )}
              {(photoPreviewUrl || isRioSelected) && (
                <div aria-hidden="true" className="tk-hidden-svg">
                  <CustomDogAvatar appearance={activeDog.appearance} mood="happy" name={activeDog.name} svgRef={svgRef} />
                </div>
              )}
            </div>

            <div className="tk-card-body">
              <div className="tk-card-head">
                <div>
                  <h2>{activeDog.name}</h2>
                  <p className="tk-card-sub">{activeDog.breedOrTag || archetype.title}</p>
                </div>
                <span className={`tk-presence-badge${effectivePresence === "memory" ? " is-mem" : ""}`}>
                  {effectivePresence === "memory" ? "In memory" : "Here with me"}
                </span>
              </div>

              <blockquote className="tk-card-quote">
                “{activeDog.message || archetype.subtitle}”
              </blockquote>

              <div aria-label="Memory or present toggle" className="tk-presence-switch">
                <button
                  className={effectivePresence === "here" ? "is-on" : ""}
                  onClick={() => changePresence("here")}
                  type="button"
                >
                  Here with me
                </button>
                <button
                  className={effectivePresence === "memory" ? "is-on" : ""}
                  onClick={() => changePresence("memory")}
                  type="button"
                >
                  In memory
                </button>
              </div>

              {/* Clean, unmistakable keepsake card actions */}
              <div className="tk-card-actions">
                <input accept="image/*" hidden onChange={handlePhotoPick} ref={fileInputRef} type="file" />
                <Link className="tk-card-primary" href="/meet">
                  {kennel.length ? `Edit ${activeDog.name}` : "Build your own dog"} →
                </Link>
                <div className="tk-card-btn-row">
                  <button className="tk-card-btn" onClick={() => fileInputRef.current?.click()} type="button">
                    {photoPreviewUrl ? "Change photo" : "Add photo"}
                  </button>
                  <button className="tk-card-btn" onClick={() => void downloadCard()} type="button">
                    Save card PNG
                  </button>
                </div>
                {photoPreviewUrl && (
                  <button
                    className="tk-card-remove"
                    onClick={() => {
                      URL.revokeObjectURL(photoPreviewUrl);
                      setPhotoPreviewUrl(null);
                    }}
                    type="button"
                  >
                    Remove photo
                  </button>
                )}
              </div>
            </div>
          </aside>

          {/* RIGHT: One Calm Picture-Book Chat */}
          <section aria-label={`Conversation with ${activeDog.name}`} className="tk-chat">
            <div className="tk-chat-head">
              <div>
                <h1>If {activeDog.name} could talk…</h1>
                <p>{activeSetup.caption}</p>
              </div>
              <div className="tk-chat-head-btns">
                <button
                  aria-pressed={autoRead}
                  className={`tk-quiet-btn${autoRead ? " is-active" : ""}`}
                  onClick={() => {
                    const next = !autoRead;
                    setAutoRead(next);
                    if (!next) stopDogSpeech();
                  }}
                  type="button"
                >
                  {autoRead ? "Auto-read on" : "Auto-read"}
                </button>
                <button className="tk-quiet-btn" onClick={downloadTranscript} type="button">
                  Save note
                </button>
                {!isRioSelected && (
                  <button className="tk-quiet-btn" onClick={() => setShowTeach((v) => !v)} type="button">
                    {showTeach ? "Close" : "+ Memory"}
                  </button>
                )}
                <button className="tk-quiet-btn" onClick={() => openSetup(activeDog, setupId, effectivePresence, false)} type="button">
                  Start fresh
                </button>
              </div>
            </div>

            {/* 7 Predefined conversation setups */}
            <div aria-label="Conversation setup" className="tk-setups" role="tablist">
              {SETUPS.map((s) => (
                <button
                  aria-selected={s.id === setupId}
                  className={s.id === setupId ? "is-on" : ""}
                  key={s.id}
                  onClick={() => openSetup(activeDog, s.id, effectivePresence, true)}
                  role="tab"
                  type="button"
                >
                  {s.label}
                </button>
              ))}
            </div>

            {showTeach && (
              <form className="tk-teach" onSubmit={handleSaveMemory}>
                <input maxLength={60} onChange={(e) => setTeachKey(e.target.value)} placeholder="Keyword (e.g. beach, Sunday)" value={teachKey} />
                <input maxLength={180} onChange={(e) => setTeachVal(e.target.value)} placeholder={`How ${activeDog.name} would answer...`} value={teachVal} />
                <button className="tk-send-btn" type="submit">Save</button>
              </form>
            )}

            <div aria-live="polite" className="tk-thread" ref={chatScrollRef} role="log">
              {messages.map((m) => (
                <article className={`tk-msg tk-${m.speaker}`} key={m.id}>
                  {m.speaker === "dog" && (
                    <span aria-hidden="true" className="tk-mini-avatar">
                      {activeDog.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <div className="tk-bubble">
                    {m.speaker === "dog" && m.whisper && <span className="tk-whisper">{m.whisper}</span>}
                    <p>{m.text}</p>
                    <div className="tk-msg-meta">
                      <small>{m.time}</small>
                      {m.speaker === "dog" && (
                        <div className="tk-msg-actions">
                          <button className="tk-hear" onClick={() => void copyLine(m.text)} type="button">
                            Copy
                          </button>
                          <button className="tk-hear" onClick={() => speakText(m.text)} type="button">
                            {isSpeaking ? "■ Stop" : "◖ Hear aloud"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
              {isThinking && (
                <div className="tk-msg tk-dog">
                  <span aria-hidden="true" className="tk-mini-avatar">
                    {activeDog.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="tk-bubble tk-thinking">
                    <span className="dot-bounce"><i /><i /><i /></span>
                    <small>Thinking softly…</small>
                  </div>
                </div>
              )}
            </div>

            {followUps.length > 0 && (
              <div className="tk-followups">
                <span>Continue with</span>
                {followUps.map((f) => (
                  <button key={f} onClick={() => sendMessage(f)} type="button">
                    {f}
                  </button>
                ))}
              </div>
            )}

            <div className="tk-prompts-wrap">
              <div className="tk-prompts">
                {shownPrompts.map((p) => (
                  <button key={p} onClick={() => sendMessage(p)} type="button">
                    {p}
                  </button>
                ))}
                {totalPages > 1 && (
                  <button
                    className="tk-more-prompts"
                    onClick={() => setPromptPage((n) => (n + 1) % totalPages)}
                    type="button"
                  >
                    More ideas ↻
                  </button>
                )}
              </div>
            </div>

            <form className="tk-composer" onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}>
              <input
                maxLength={240}
                onChange={(e) => setInput(e.target.value)}
                placeholder={effectivePresence === "memory" ? `Write a thought for ${activeDog.name}…` : `Say something to ${activeDog.name}…`}
                value={input}
              />
              <button
                aria-label={isListening ? "Stop voice input" : "Dictate message"}
                className={`tk-mic${isListening ? " is-live" : ""}`}
                onClick={startDictation}
                title="Optional voice dictation"
                type="button"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <rect fill="none" height="11" rx="3" stroke="currentColor" strokeWidth="2" width="6" x="9" y="3" />
                  <path d="M5 11a7 7 0 0 0 14 0M12 18v3" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
                </svg>
              </button>
              <button className="tk-send-btn" disabled={!input.trim() || isThinking} type="submit">
                Send
              </button>
            </form>
          </section>
        </div>
      </main>

      {toast && <div aria-live="polite" className="dbm-toast" role="status">{toast}</div>}
    </div>
  );
}
