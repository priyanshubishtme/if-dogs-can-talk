"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ChangeEvent } from "react";
import { copy } from "@/app/content";
import { DogIllustration } from "@/app/components/dog-illustration";
import { createLocalReply, type DogConversationProfile, type Presence, type Trait } from "@/app/lib/dog-reply";
import { defaultDogIllustration, makeIllustration } from "@/app/lib/illustrate-image";

type DogProfile = DogConversationProfile & { illustration: string };

type WallStory = {
  name: string;
  note: string;
  presence: Presence;
};

type ChatMessage = {
  speaker: "you" | "dog";
  text: string;
};

type SpeechRecognitionResultLike = ArrayLike<{ transcript: string }> & { isFinal: boolean };
type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
};
type SpeechRecognitionErrorLike = { error: string };
type BrowserSpeechRecognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
};
type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: new () => BrowserSpeechRecognition;
  webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
};

const RIO_NAME = copy.wall.rioName;
const PROFILE_KEY = "if-dogs-can-talk:profile";
const WALL_KEY = "if-dogs-can-talk:wall";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const traitKeys: Trait[] = ["goofy", "calm", "clingy", "independent"];
const defaultTraits: Record<Trait, number> = {
  goofy: 3,
  calm: 2,
  clingy: 3,
  independent: 2,
};

const rioDemo: DogProfile = {
  name: RIO_NAME,
  look: "A cream-and-golden puppy",
  personality: { goofy: 4, calm: 2, clingy: 3, independent: 2 },
  favorite: "Walks, play, sweets and cookies",
  quirk: "Chewing things and joining a secret snack",
  met: "He followed me from the street",
  message: copy.chat.demoMessage,
  presence: "memory",
  illustration: "",
};

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot() {
  return true;
}

function blankProfile(): DogProfile {
  return {
    name: "",
    look: "",
    personality: { ...defaultTraits },
    favorite: "",
    quirk: "",
    met: "",
    message: "",
    presence: "here",
    illustration: "",
  };
}

function isDogProfile(value: unknown): value is DogProfile {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<DogProfile>;
  const traits = candidate.personality;
  return (
    typeof candidate.name === "string" &&
    typeof candidate.look === "string" &&
    typeof candidate.favorite === "string" &&
    typeof candidate.quirk === "string" &&
    typeof candidate.met === "string" &&
    typeof candidate.message === "string" &&
    typeof candidate.illustration === "string" &&
    (candidate.presence === "here" || candidate.presence === "memory") &&
    !!traits &&
    traitKeys.every(
      (key) =>
        typeof traits[key] === "number" &&
        Number.isInteger(traits[key]) &&
        traits[key] >= 0 &&
        traits[key] <= 4,
    )
  );
}

function isWallStory(value: unknown): value is WallStory {
  if (!value || typeof value !== "object") return false;
  const story = value as Partial<WallStory>;
  return (
    typeof story.name === "string" &&
    typeof story.note === "string" &&
    (story.presence === "here" || story.presence === "memory")
  );
}

function isWallStoryList(value: unknown): value is WallStory[] {
  return Array.isArray(value) && value.every(isWallStory);
}


function loadIllustration(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = document.createElement("img");
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The dog illustration could not be loaded."));
    image.src = source;
  });
}

async function drawKeepsake(profile: DogProfile, quote: string): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const context = canvas.getContext("2d");
  if (!context) return Promise.reject(new Error("Canvas is not available in this browser."));

  context.fillStyle = "#fbf5e9";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#f4ded9";
  context.beginPath();
  context.arc(950, 290, 255, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#e9bd77";
  context.beginPath();
  context.ellipse(920, 340, 140, 155, 0, 0, Math.PI * 2);
  context.fill();
  const portrait = await loadIllustration(profile.illustration || defaultDogIllustration());
  context.save();
  context.beginPath();
  context.arc(920, 300, 225, 0, Math.PI * 2);
  context.clip();
  context.drawImage(portrait, 695, 75, 450, 450);
  context.restore();

  context.fillStyle = "#c64237";
  context.font = "700 24px Arial, sans-serif";
  context.fillText(copy.brand.toUpperCase(), 92, 112);
  context.fillStyle = "#382b28";
  const name = profile.name.toUpperCase();
  let nameSize = 70;
  context.font = `700 ${nameSize}px Arial, sans-serif`;
  while (context.measureText(name).width > 610 && nameSize > 36) {
    nameSize -= 2;
    context.font = `700 ${nameSize}px Arial, sans-serif`;
  }
  context.fillText(name, 92, 224, 610);
  context.font = "italic 34px Georgia, serif";
  context.fillStyle = "#513e37";

  const maxQuoteWidth = 610;
  const quoteLines: string[] = [];
  const words = quote.split(/\s+/);
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (context.measureText(next).width > maxQuoteWidth && line) {
      quoteLines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) quoteLines.push(line);
  const visibleLines = quoteLines.slice(0, 4);
  if (quoteLines.length > visibleLines.length) {
    let lastLine = visibleLines[visibleLines.length - 1];
    while (lastLine && context.measureText(`${lastLine}…`).width > maxQuoteWidth) {
      lastLine = lastLine.slice(0, -1);
    }
    visibleLines[visibleLines.length - 1] = `${lastLine.trimEnd()}…`;
  }
  visibleLines.forEach((quoteLine, index) => {
    context.fillText(quoteLine, 92, 316 + index * 44, maxQuoteWidth);
  });
  context.fillStyle = "#8b6656";
  context.font = "500 22px Arial, sans-serif";
  context.fillText(copy.chat.keepsakeLine, 92, 548);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("The keepsake could not be made."));
    }, "image/png");
  });
}

type SiteExperienceProps = { initialCreate?: boolean; chatOnly?: boolean };

export function SiteExperience({ initialCreate = false, chatOnly = false }: SiteExperienceProps) {
  const router = useRouter();
  const [profile, setProfile] = useState<DogProfile | null>(null);
  const [wall, setWall] = useState<WallStory[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [form, setForm] = useState<DogProfile>(blankProfile);
  const [isCreating, setIsCreating] = useState(initialCreate);
  const [creationStep, setCreationStep] = useState(1);
  const [isReplying, setIsReplying] = useState(false);
  const [chatSource, setChatSource] = useState<"device" | "local" | "claude">("device");
  const [chatConsent, setChatConsent] = useState(false);
  const [claudeStatus, setClaudeStatus] = useState<"checking" | "connected" | "missing" | "unavailable">("checking");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [filmMotionOverride, setFilmMotionOverride] = useState<boolean | null>(null);
  const [notice, setNotice] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const chatMessagesRef = useRef<HTMLDivElement>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speechRecognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const filmPlaying = filmMotionOverride ?? !prefersReducedMotion;

  useEffect(() => {
    try {
      const savedProfile = window.localStorage.getItem(PROFILE_KEY);
      if (savedProfile) {
        const parsedProfile: unknown = JSON.parse(savedProfile);
        if (!isDogProfile(parsedProfile)) throw new Error("Saved dog profile has an unexpected shape.");
        // Browser storage is read after hydration to keep the server and first client renders aligned.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setProfile(parsedProfile);
      }

      const savedWall = window.localStorage.getItem(WALL_KEY);
      if (savedWall) {
        const parsedWall: unknown = JSON.parse(savedWall);
        if (!isWallStoryList(parsedWall)) throw new Error("Saved wall has an unexpected shape.");
        setWall(parsedWall);
      }
    } catch (error) {
      console.error("Could not read the locally saved dog story.", error);
      setNotice(copy.create.storageError);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/chat", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Chat status request failed with status ${response.status}.`);
        const result: unknown = await response.json();
        if (!result || typeof result !== "object" || !("claudeConfigured" in result) || typeof result.claudeConfigured !== "boolean") {
          throw new Error("The chat status response was invalid.");
        }
        if (active) setClaudeStatus(result.claudeConfigured ? "connected" : "missing");
      })
      .catch((error: unknown) => {
        console.error("Could not check the Claude connection.", error);
        if (active) setClaudeStatus("unavailable");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isCreating && !dialog.open) dialog.showModal();
    if (!isCreating && dialog.open) dialog.close();
  }, [isCreating]);

  useEffect(() => {
    if (!isCreating) return;
    const frame = window.requestAnimationFrame(() => {
      dialogRef.current?.querySelector<HTMLElement>(".create-step input, .create-step textarea")?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [creationStep, isCreating]);

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(".reveal");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 },
    );
    elements.forEach((element) => observer.observe(element));
    document.documentElement.classList.add("motion-ready");

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("motion-ready");
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const chatLog = chatMessagesRef.current;
    if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
  }, [messages, isReplying]);

  useEffect(() => () => {
    speechRecognitionRef.current?.abort();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const activeDog = profile ?? rioDemo;

  function openCreator() {
    setNotice("");
    setMobileMenuOpen(false);
    setCreationStep(1);
    setForm(profile ?? blankProfile());
    setIsCreating(true);
  }

  function updateForm<K extends keyof DogProfile>(key: K, value: DogProfile[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice(copy.create.imageError);
      input.value = "";
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setNotice(copy.chat.photoTooLarge);
      input.value = "";
      return;
    }

    try {
      setNotice(copy.chat.imageLoading);
      const illustration = await makeIllustration(file, form.look);
      setForm((current) => ({ ...current, illustration }));
      setNotice("");
    } catch (error) {
      console.error("Could not create an on-device illustration.", error);
      setNotice(copy.create.imageError);
    } finally {
      input.value = "";
    }
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextProfile = { ...form, name: form.name.trim() };
    if (!nextProfile.name) {
      setNotice(copy.create.required);
      return;
    }

    try {
      stopSpeech();
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile));
      setProfile(nextProfile);
      setMessages([]);
      setChatSource("device");
      setChatConsent(false);
      setNotice(copy.chat.added);
      setIsCreating(false);
      if (window.location.pathname !== "/talk") router.push("/talk");
    } catch (error) {
      console.error("Could not save the dog story on this device.", error);
      setNotice(copy.create.storageError);
    }
  }

  function handleCreatorSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creationStep === 1 && !form.name.trim()) {
      setNotice(copy.create.required);
      document.getElementById("dog-name")?.focus();
      return;
    }
    setNotice("");
    if (creationStep < 3) {
      setCreationStep((step) => step + 1);
      return;
    }
    saveProfile(event);
  }

  function speakText(text: string) {
    if (!("speechSynthesis" in window)) {
      setNotice(copy.chat.noSpeech);
      return;
    }

    const synthesis = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synthesis.getVoices();
    const englishVoice = voices.find((voice) => /^en(?:-|_)/i.test(voice.lang) && /natural|premium|enhanced/i.test(voice.name))
      ?? voices.find((voice) => /^en(?:-|_)/i.test(voice.lang));
    if (englishVoice) utterance.voice = englishVoice;
    utterance.rate = 0.9;
    utterance.pitch = 1.08;
    utterance.onend = () => {
      if (utteranceRef.current !== utterance) return;
      utteranceRef.current = null;
      setIsSpeaking(false);
    };
    utterance.onerror = (event) => {
      if (utteranceRef.current !== utterance) return;
      utteranceRef.current = null;
      setIsSpeaking(false);
      if (event.error !== "canceled" && event.error !== "interrupted") {
        console.error("Browser speech synthesis failed.", event.error);
        setNotice(copy.chat.speechError);
      }
    };

    try {
      synthesis.cancel();
      utteranceRef.current = utterance;
      setIsSpeaking(true);
      synthesis.speak(utterance);
    } catch (error) {
      utteranceRef.current = null;
      setIsSpeaking(false);
      console.error("Could not start browser speech synthesis.", error);
      setNotice(copy.chat.speechError);
    }
  }

  async function askDog(text = question, speakReply = false) {
    const nextQuestion = text.trim();
    if (!nextQuestion || isReplying) return;
    if (!chatConsent) {
      const reply = createLocalReply(activeDog, nextQuestion);
      setMessages((current) => [
        ...current,
        { speaker: "you", text: nextQuestion },
        { speaker: "dog", text: reply },
      ]);
      setQuestion("");
      setNotice("");
      setChatSource("device");
      if (speakReply) speakText(reply);
      return;
    }

    const history = messages.slice(-8);
    setMessages((current) => [...current, { speaker: "you", text: nextQuestion }]);
    setQuestion("");
    setNotice("");
    setIsReplying(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          profile: {
            name: activeDog.name,
            look: activeDog.look,
            personality: activeDog.personality,
            favorite: activeDog.favorite,
            quirk: activeDog.quirk,
            met: activeDog.met,
            message: activeDog.message,
            presence: activeDog.presence,
          },
          message: nextQuestion,
          history,
          consent: true,
        }),
      });
      const result: unknown = await response.json();
      const payload = result && typeof result === "object" ? result as Record<string, unknown> : {};

      if (!response.ok) {
        if (response.status === 400 || response.status === 413 || response.status === 429) {
          setMessages((current) => current.slice(0, -1));
          setQuestion(nextQuestion);
          setNotice(typeof payload.error === "string" ? payload.error : copy.chat.serverError);
          return;
        }
        throw new Error(`Chat request failed with status ${response.status}.`);
      }
      if (typeof payload.reply !== "string" || !payload.reply.trim()) {
        throw new Error("The chat service returned an empty reply.");
      }

      const reply = payload.reply;
      setMessages((current) => [...current, { speaker: "dog", text: reply }]);
      setChatSource(payload.source === "claude" ? "claude" : "local");
      if (speakReply) speakText(reply);
    } catch (error) {
      console.error("The chat service could not be reached; using a local reply.", error);
      const reply = createLocalReply(activeDog, nextQuestion);
      setMessages((current) => [...current, { speaker: "dog", text: reply }]);
      setChatSource("device");
      if (speakReply) speakText(reply);
    } finally {
      setIsReplying(false);
    }
  }

  function startVoiceConversation() {
    if (isListening) {
      speechRecognitionRef.current?.abort();
      speechRecognitionRef.current = null;
      setIsListening(false);
      return;
    }

    const speechWindow = window as SpeechRecognitionWindow;
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setNotice(copy.chat.voiceUnsupported);
      return;
    }

    const recognition = new Recognition();
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const result = event.results[event.resultIndex];
      const transcript = result?.[0]?.transcript.trim();
      if (result?.isFinal && transcript) {
        setQuestion(transcript);
        void askDog(transcript, true);
      }
    };
    recognition.onerror = (event) => {
      if (event.error !== "aborted") setNotice(copy.chat.voiceError);
    };
    recognition.onend = () => {
      if (speechRecognitionRef.current === recognition) speechRecognitionRef.current = null;
      setIsListening(false);
    };

    try {
      setNotice("");
      setIsListening(true);
      speechRecognitionRef.current = recognition;
      recognition.start();
    } catch (error) {
      speechRecognitionRef.current = null;
      setIsListening(false);
      console.error("Could not start browser speech recognition.", error);
      setNotice(copy.chat.voiceError);
    }
  }

  function addToWall() {
    if (!profile) {
      setNotice(copy.chat.writeFirst);
      openCreator();
      return;
    }

    const story: WallStory = {
      name: profile.name,
      note: profile.message.trim() || profile.quirk.trim() || profile.favorite.trim(),
      presence: profile.presence,
    };
    const nextWall = [story, ...wall.filter((item) => item.name !== story.name)].slice(0, 8);

    try {
      window.localStorage.setItem(WALL_KEY, JSON.stringify(nextWall));
      setWall(nextWall);
      setNotice(copy.chat.added);
    } catch (error) {
      console.error("Could not add the story to this device's wall.", error);
      setNotice(copy.create.storageError);
    }
  }

  function removeFromWall() {
    if (!profile) return;
    const nextWall = wall.filter((story) => story.name !== profile.name);
    try {
      window.localStorage.setItem(WALL_KEY, JSON.stringify(nextWall));
      setWall(nextWall);
      setNotice(copy.wall.removed);
    } catch (error) {
      console.error("Could not remove the story from this device's wall.", error);
      setNotice(copy.create.storageError);
    }
  }

  async function saveKeepsake() {
    const quote = messages.findLast((message) => message.speaker === "dog")?.text || activeDog.message.trim() || copy.chat.keepsakeLine;
    try {
      const blob = await drawKeepsake(activeDog, quote);
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.download = `${activeDog.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-keepsake.png`;
      document.body.append(link);
      try {
        link.click();
      } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      setNotice(copy.chat.keepsakeReady);
    } catch (error) {
      console.error("Could not create the keepsake image.", error);
      setNotice(copy.chat.keepsakeError);
    }
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setIsSpeaking(false);
  }

  function speakLastReply() {
    if (isSpeaking) {
      stopSpeech();
      return;
    }

    const text = [...messages].reverse().find((message) => message.speaker === "dog")?.text;
    if (!text) {
      setNotice(copy.chat.nothingToRead);
      return;
    }

    speakText(text);
  }

  function deleteStory() {
    if (!window.confirm(copy.chat.deleteConfirm)) return;
    stopSpeech();
    try {
      window.localStorage.removeItem(PROFILE_KEY);
      const nextWall = profile ? wall.filter((story) => story.name !== profile.name) : wall;
      if (nextWall.length) window.localStorage.setItem(WALL_KEY, JSON.stringify(nextWall));
      else window.localStorage.removeItem(WALL_KEY);
      setProfile(null);
      setWall(nextWall);
      setMessages([]);
      setChatSource("device");
      setChatConsent(false);
      setNotice(copy.chat.deleted);
    } catch (error) {
      console.error("Could not delete the locally saved story.", error);
      setNotice(copy.create.storageError);
    }
  }

  return (
    <>
      <div className={`site-theme${isDarkTheme ? " theme-dark" : ""}`}>
      <div className="site-frame">
        <header className="site-header">
          <Link aria-label={copy.brand} className="wordmark" href={chatOnly ? "/" : "#top"}>
            <span aria-hidden="true" className="wordmark-mark">w</span>
            <span>{copy.brand}</span>
          </Link>
          <button
            aria-controls="site-navigation"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? copy.nav.close : copy.nav.menu}
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen((open) => !open)}
            type="button"
          >
            <span aria-hidden="true">{mobileMenuOpen ? "×" : "☰"}</span>
          </button>
          <nav
            aria-label={copy.nav.label}
            className={`main-nav${mobileMenuOpen ? " nav-open" : ""}`}
            id="site-navigation"
            onClick={() => setMobileMenuOpen(false)}
          >
            {chatOnly ? (
              <Link href="/">{copy.nav.home}</Link>
            ) : (
              <>
                <Link href="/talk">{copy.nav.talk}</Link>
                <a href="#how">{copy.nav.how}</a>
                <a href="#wall">{copy.nav.wall}</a>
                <a href="#rio">{copy.nav.rio}</a>
              </>
            )}
            <button
              aria-label={isDarkTheme ? copy.nav.switchToPaper : copy.nav.switchToNight}
              aria-pressed={isDarkTheme}
              className="theme-toggle"
              onClick={() => setIsDarkTheme((value) => !value)}
              type="button"
            >
              <span aria-hidden="true">◐</span>
              {isDarkTheme ? copy.nav.paper : copy.nav.night}
            </button>
            {profile ? (
              <button className="button button-small" onClick={openCreator} type="button">
                {profile.name}<span aria-hidden="true">↗</span>
              </button>
            ) : (
              <a className="button button-small" href="/meet" rel="noopener noreferrer" target="_blank">
                {copy.nav.cta}<span aria-hidden="true">↗</span>
              </a>
            )}
          </nav>
        </header>

        <main id="main">
        {!chatOnly && (
        <section aria-labelledby="hero-title" className="hero-section" id="top">
          <div className="hero-copy">
            <p className="eyebrow"><span aria-hidden="true" />{copy.hero.eyebrow}</p>
            <h1 aria-label={copy.hero.title} id="hero-title">
              {copy.hero.titleLines.map((line) => <span aria-hidden="true" key={line}>{line}</span>)}
            </h1>
            <p className="hero-intro">{copy.hero.intro}</p>
            <p className="hero-note">{copy.hero.note}</p>
            <div className="hero-actions">
              <a className="button" href="/meet" rel="noopener noreferrer" target="_blank">
                {copy.hero.cta}<span aria-hidden="true">↗</span>
              </a>
              <Link className="text-link" href="/talk">{copy.hero.chatCta}<span aria-hidden="true">↗</span></Link>
            </div>
            <div className="hero-proof">
              <span className="proof-star" aria-hidden="true">✳</span>
              <span>{copy.wall.badge}</span>
              <span className="proof-line" />
              <span>{copy.heroProof.line}</span>
            </div>
          </div>

          <div className="hero-art" aria-label={copy.hero.artAlt} role="img">
            <div aria-hidden="true" className="hero-orbit orbit-one" />
            <div aria-hidden="true" className="hero-orbit orbit-two" />
            <div aria-hidden="true" className="hero-sun" />
            <div className="hero-character">
              {profile?.illustration ? (
                <Image
                  alt={copy.create.portraitAlt.replace("{name}", profile.name)}
                  className="custom-dog-art"
                  height={520}
                  src={profile.illustration}
                  unoptimized
                  width={520}
                />
              ) : (
                <DogIllustration />
              )}
            </div>
            <span className="hero-sticker">{copy.hero.sticker}<span aria-hidden="true">✦</span></span>
            <span className="hero-bubble" aria-hidden="true">{copy.hero.bubble}</span>
            <span aria-hidden="true" className="hero-caption">{copy.hero.caption}</span>
            <span aria-hidden="true" className="tiny-heart">♥</span>
          </div>
          <a aria-label={copy.hero.scroll} className="scroll-cue" href="#how">
            <span aria-hidden="true">↓</span>{copy.hero.scroll}
          </a>
        </section>
        )}

        {chatOnly && (
        <section aria-labelledby="chat-title" className="chat-section section-pad" id="talk">
          <div className="chat-intro">
            <p className="eyebrow"><span aria-hidden="true" />{copy.chat.eyebrow}</p>
            <h2 id="chat-title">
              {profile ? copy.chat.title.replace("{name}", activeDog.name) : copy.chat.demoTitle}
            </h2>
            <p>
              {profile
                ? activeDog.presence === "memory"
                  ? copy.chat.memoryNote
                  : copy.chat.note
                : copy.chat.sampleNote}
            </p>
            <p aria-live="polite" className="chat-local-note" id="chat-mode-note">
              {claudeStatus === "checking"
                ? copy.chat.claudeChecking
                : claudeStatus === "connected"
                  ? copy.chat.claudeReady
                  : claudeStatus === "missing"
                    ? copy.chat.claudeMissing
                    : copy.chat.claudeUnavailable}
            </p>
            {!profile && <span className="demo-label">{copy.chat.sample}</span>}
          </div>
          <div className={`chat-card${isReplying ? " is-replying" : ""}${isSpeaking ? " is-speaking" : ""}${isListening ? " is-listening" : ""}`}>
            <div className="chat-card-top">
              <div className="chat-avatar">
                {activeDog.illustration ? (
                  <Image
                    alt={copy.create.portraitAlt.replace("{name}", activeDog.name)}
                    className="chat-photo-art"
                    height={96}
                    src={activeDog.illustration}
                    unoptimized
                    width={96}
                  />
                ) : (
                  <DogIllustration />
                )}
              </div>
              <div><strong>{activeDog.name}</strong><span>{activeDog.presence === "memory" ? copy.chat.memoryStatus : copy.chat.hereStatus}</span></div>
              <span className="chat-local">
                <span aria-hidden="true" />
                {chatSource === "claude"
                  ? copy.chat.aiConversation
                  : chatSource === "local"
                    ? copy.chat.serverLocal
                    : profile
                      ? copy.chat.deviceLocal
                      : copy.chat.privateDemo}
              </span>
            </div>
            <div aria-live="polite" aria-relevant="additions text" className="chat-messages" ref={chatMessagesRef} role="log">
              {messages.length === 0 ? (
                <div className="chat-welcome">
                  <span className="chat-dog-bubble">
                    {profile
                      ? (activeDog.presence === "memory" ? copy.chat.welcomeMemory : copy.chat.welcomeHere).replace("{name}", activeDog.name)
                      : copy.chat.sampleWelcome}
                  </span>
                  <p>{copy.chat.promptsTitle}</p>
                  <div className="prompt-pills">
                    {copy.chat.questions.map((prompt) => (
                      <button disabled={isReplying} key={prompt} onClick={() => void askDog(prompt)} type="button">{prompt}</button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((message, index) => (
                  <p className={`chat-bubble ${message.speaker === "you" ? "bubble-you" : "bubble-dog"}`} key={`${index}-${message.text}`}>
                    {message.text}
                  </p>
                ))
              )}
              {isReplying && <p className="chat-thinking" role="status">{copy.chat.thinking}</p>}
            </div>
            {claudeStatus === "connected" && (
              <label className="chat-consent">
                <input checked={chatConsent} onChange={(event) => setChatConsent(event.target.checked)} type="checkbox" />
                <span id="chat-consent-copy">{copy.chat.consent}</span>
              </label>
            )}
            <form
              className="chat-form"
              onSubmit={(event) => {
                event.preventDefault();
                void askDog();
              }}
            >
              <label className="visually-hidden" htmlFor="chat-question">{copy.chat.customPlaceholder}</label>
              <input
                id="chat-question"
                aria-describedby={claudeStatus === "connected" ? "chat-consent-copy" : "chat-mode-note"}
                disabled={isReplying}
                maxLength={240}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder={copy.chat.customPlaceholder}
                value={question}
              />
              <button
                aria-label={isListening ? copy.chat.stopListening : copy.chat.voice}
                aria-pressed={isListening}
                className={`voice-button${isListening ? " is-listening" : ""}`}
                disabled={isReplying}
                onClick={startVoiceConversation}
                type="button"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <rect height="11" rx="5.5" width="6" x="9" y="2" />
                  <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V22m-4 0h8" />
                </svg>
                <span>{isListening ? copy.chat.stopListening : copy.chat.voice}</span>
              </button>
              <button aria-label={copy.chat.send} className="send-button" disabled={isReplying || !question.trim()} type="submit">↗</button>
            </form>
            <p className="chat-voice-note">{copy.chat.voiceNote}</p>
            <div className="chat-actions">
              <button aria-pressed={isSpeaking} className="quiet-button" onClick={speakLastReply} type="button">
                <span aria-hidden="true">{isSpeaking ? "■" : "◖"}</span>
                {isSpeaking ? copy.chat.stop : copy.chat.speak}
              </button>
              <button className="quiet-button" onClick={saveKeepsake} type="button">
                <span aria-hidden="true">↓</span>{copy.chat.share}
              </button>
            </div>
          </div>
        </section>
        )}

        {!chatOnly && (
        <>
        <section aria-labelledby="how-title" className="how-section section-pad" id="how">
          <div className="section-heading reveal">
            <p className="eyebrow"><span aria-hidden="true" />{copy.how.eyebrow}</p>
            <h2 id="how-title">{copy.how.title}</h2>
          </div>
          <div className="step-grid">
            {copy.how.cards.map((card, index) => (
              <article className={`step-card step-${card.tone} reveal`} key={card.number}>
                <span className="step-number">{card.number}</span>
                <div aria-hidden="true" className={`step-doodle doodle-${card.art}`}>
                  {index === 0 ? <DogIllustration /> : <span>{index === 1 ? "✳" : "♥"}</span>}
                </div>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
                <span aria-hidden="true" className="step-arrow">↗</span>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="film-title" className="film-section section-pad">
          <div className="film-heading reveal">
            <div>
              <p className="eyebrow"><span aria-hidden="true" />{copy.film.eyebrow}</p>
              <h2 id="film-title">{copy.film.title}</h2>
            </div>
            <div className="film-intro">
              <p>{copy.film.intro}</p>
              <p className="film-sound-note">{copy.film.processNote}</p>
              <button
                aria-pressed={filmPlaying}
                className="film-toggle"
                onClick={() => setFilmMotionOverride(!filmPlaying)}
                type="button"
              >
                <span aria-hidden="true">{filmPlaying ? "Ⅱ" : "▶"}</span>
                {filmPlaying ? copy.film.pause : copy.film.play}
              </button>
            </div>
          </div>
          <div className={`film-grid${filmPlaying ? " film-playing" : ""}`}>
            <figure className="film-card film-card-large reveal">
              <Image
                alt={copy.film.walkAlt}
                className="film-image"
                height={600}
                src={filmPlaying ? "/assets/illustrated/rio-walk.webp" : "/assets/illustrated/rio-walk-poster.webp"}
                unoptimized
                width={800}
              />
              <figcaption><span>{copy.film.captions[0]}</span><span aria-hidden="true">↗</span></figcaption>
            </figure>
            <figure className="film-card film-card-small reveal">
              <Image
                alt={copy.film.closeAlt}
                className="film-image"
                height={600}
                src={filmPlaying ? "/assets/illustrated/rio-close.webp" : "/assets/illustrated/rio-close-poster.webp"}
                unoptimized
                width={800}
              />
              <figcaption><span>{copy.film.captions[1]}</span><span aria-hidden="true">↗</span></figcaption>
            </figure>
            <figure className="film-card film-card-wide reveal">
              <Image
                alt={copy.film.homeAlt}
                className="film-image"
                height={450}
                src={filmPlaying ? "/assets/illustrated/rio-home.webp" : "/assets/illustrated/rio-home-poster.webp"}
                unoptimized
                width={1000}
              />
              <figcaption><span>{copy.film.captions[2]}</span><span aria-hidden="true">↗</span></figcaption>
            </figure>
          </div>
        </section>

        <section aria-labelledby="wall-title" className="wall-section section-pad" id="wall">
          <div className="wall-heading reveal">
            <p className="eyebrow"><span aria-hidden="true" />{copy.wall.eyebrow}</p>
            <h2 id="wall-title">{copy.wall.title}</h2>
            <p>{copy.wall.intro}</p>
          </div>
          <div className="wall-content reveal">
            <div className="wall-rio-card">
              <span className="wall-card-spark" aria-hidden="true">✳</span>
              <div className="wall-rio-art">
                <Image
                  alt={copy.wall.rioImageAlt}
                  height={360}
                  src="/assets/illustrated/rio-puppy-portrait.webp"
                  unoptimized
                  width={480}
                />
              </div>
              <div className="wall-card-copy">
                <span>{copy.wall.rioLabel}</span>
                <h3>{RIO_NAME}</h3>
                <p>{copy.wall.rioText}</p>
              </div>
              <span className="memory-ribbon">{copy.wall.firstStory}</span>
            </div>
            <div className="wall-stories" aria-live="polite">
              {wall.length === 0 ? (
                <div className="wall-empty">
                  <span aria-hidden="true" className="empty-sun">✳</span>
                  <h3>{copy.wall.emptyTitle}</h3>
                  <p>{copy.wall.emptyText}</p>
                  {profile ? (
                    <button className="button button-small" onClick={addToWall} type="button">
                      {copy.wall.add}<span aria-hidden="true">↗</span>
                    </button>
                  ) : (
                    <a className="button button-small" href="/meet" rel="noopener noreferrer" target="_blank">
                      {copy.hero.cta}<span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              ) : (
                <>
                  {wall.map((story) => (
                    <article className="wall-story" key={story.name}>
                      <span className="wall-story-mark" aria-hidden="true">♥</span>
                      <div><h3>{story.name}</h3><p>{story.note || copy.wall.badge}</p><small>{story.presence === "memory" ? copy.chat.heldClose : copy.chat.wallStatusHere} · {copy.wall.badge}</small></div>
                    </article>
                  ))}
                  {profile && wall.some((story) => story.name === profile.name) && (
                    <button className="quiet-button wall-remove" onClick={removeFromWall} type="button">{copy.wall.remove}</button>
                  )}
                  {profile && !wall.some((story) => story.name === profile.name) && (
                    <button className="quiet-button wall-remove" onClick={addToWall} type="button">{copy.wall.add}</button>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="wall-consent"><span aria-hidden="true">↳</span>{copy.wall.localWall}</div>
        </section>

        <section aria-labelledby="rio-title" className="rio-section section-pad" id="rio">
          <div className="rio-topline reveal">
            <p className="eyebrow"><span aria-hidden="true" />{copy.rio.eyebrow}</p>
            <span>{copy.rio.chapterMark}</span>
          </div>
          <div className="rio-opening">
            <div className="rio-title-wrap reveal">
              <p>{copy.rio.intro}</p>
              <h2 id="rio-title">{copy.rio.title}</h2>
            </div>
            <div aria-label={copy.rio.imageAlt} className="rio-hero-art reveal" role="img">
              <div className="rio-moon" aria-hidden="true" />
              <div className="rio-rooftop" aria-hidden="true" />
              <div className="rio-hero-character" aria-hidden="true">
                <Image
                  alt=""
                  className="rio-hero-image"
                  height={480}
                  src="/assets/illustrated/rio-golden-portrait.webp"
                  unoptimized
                  width={640}
                />
              </div>
              <span className="rio-image-note">{copy.rio.rooftopNote}</span>
            </div>
          </div>
          <div className="rio-timeline">
            {copy.rio.chapters.map((chapter, index) => (
              <article className="rio-chapter reveal" key={chapter.number}>
                <span className="rio-chapter-number">{chapter.number}</span>
                <div><h3>{chapter.title}</h3><p>{chapter.text}</p></div>
                {index < 3 && <span aria-hidden="true" className="chapter-star">✳</span>}
              </article>
            ))}
          </div>
          <div className="rio-letter reveal">
            <span className="letter-label">{copy.rio.letterTitle}</span>
            <blockquote>“{copy.rio.letter}”</blockquote>
            <p>{copy.rio.letterNote}</p>
            <span aria-hidden="true" className="letter-paw">♥</span>
          </div>
        </section>

        <section aria-label={copy.finale.label} className="finale-section">
          <div className="finale-doodle" aria-hidden="true"><DogIllustration /></div>
          <p className="eyebrow"><span aria-hidden="true" />{copy.finale.eyebrow}</p>
          <h2>{copy.finale.title}</h2>
          <a className="button button-light" href="/meet" rel="noopener noreferrer" target="_blank">{copy.hero.cta}<span aria-hidden="true">↗</span></a>
        </section>
        </>
        )}
        </main>

        <footer className="site-footer">
          <Link className="wordmark" href={chatOnly ? "/" : "#top"}><span aria-hidden="true" className="wordmark-mark">w</span><span>{copy.brand}</span></Link>
          <p>{copy.footer.note}</p>
          <p>{copy.footer.privacy}</p>
        </footer>
      </div>

      <dialog
        aria-labelledby="create-title"
        className="create-dialog"
        onCancel={(event) => {
          event.preventDefault();
          setIsCreating(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            dialogRef.current?.close();
            setIsCreating(false);
          }
        }}
        ref={dialogRef}
      >
        <div className="creator-layout">
          <aside className="creator-aside">
            <p className="creator-aside-eyebrow">{copy.create.eyebrow}</p>
            <div className="creator-art-stage">
              <span aria-hidden="true" className="creator-art-sun" />
              <div aria-hidden="true" className="creator-art-dog"><DogIllustration /></div>
              <span className="creator-art-sticker">{copy.hero.bubble}</span>
              <span className="creator-art-step">0{creationStep} / 03</span>
            </div>
            <p className="creator-aside-title">{copy.create.asideTitle}</p>
            <p className="creator-aside-note">{copy.create.asideNote}</p>
            <ol aria-label={copy.create.eyebrow} className="creator-step-list">
              {copy.create.stepLabels.map((label, index) => (
                <li aria-current={index + 1 === creationStep ? "step" : undefined} className={index + 1 === creationStep ? "is-current" : ""} key={label}>
                  <span>0{index + 1}</span>{label}
                </li>
              ))}
            </ol>
          </aside>
          <div className="creator-panel">
            <div className="dialog-top">
              <div>
                <p className="eyebrow"><span aria-hidden="true" />{copy.create.eyebrow}</p>
                <h2 id="create-title">{copy.create.stepTitles[creationStep - 1]}</h2>
                <p>{copy.create.stepDescriptions[creationStep - 1]}</p>
              </div>
              <button aria-label={copy.create.cancel} className="dialog-close" onClick={() => setIsCreating(false)} type="button">×</button>
            </div>
            <div className="create-progress">
              <div
                aria-label={copy.create.progress.replace("{current}", String(creationStep))}
                aria-valuemax={3}
                aria-valuemin={1}
                aria-valuenow={creationStep}
                className="create-progress-track"
                role="progressbar"
              >
                <span style={{ width: `${(creationStep / 3) * 100}%` }} />
              </div>
              <span aria-live="polite">{copy.create.progress.replace("{current}", String(creationStep))}</span>
            </div>
            <form className="create-form" onSubmit={handleCreatorSubmit}>
              <div className="create-step" key={creationStep}>
                {creationStep === 1 && (
                  <>
                    <label className="field-label" htmlFor="dog-name">{copy.create.name}
                      <input id="dog-name" maxLength={48} onChange={(event) => updateForm("name", event.target.value)} placeholder={copy.create.namePlaceholder} required value={form.name} />
                    </label>
                    <label className="field-label" htmlFor="dog-look">{copy.create.look}
                      <input id="dog-look" maxLength={120} onChange={(event) => updateForm("look", event.target.value)} placeholder={copy.create.lookPlaceholder} value={form.look} />
                    </label>
                    <div className="field-label photo-field">
                      <label htmlFor="dog-photo">{copy.create.photo}</label>
                      <p>{copy.create.photoHint}</p>
                      <input accept="image/*" id="dog-photo" onChange={handlePhotoChange} type="file" />
                      {form.illustration && <Image alt={copy.create.portraitAlt.replace("{name}", form.name || copy.create.namePlaceholder)} className="photo-preview" height={180} src={form.illustration} unoptimized width={240} />}
                    </div>
                  </>
                )}
                {creationStep === 2 && (
                  <>
                    <fieldset className="traits-fieldset">
                      <legend>{copy.create.personality}</legend>
                      <div className="traits-grid">
                        {copy.create.traits.map((trait) => (
                          <label className="trait-control" htmlFor={`trait-${trait.key}`} key={trait.key}>
                            <span>{trait.label}</span>
                            <input
                              id={`trait-${trait.key}`}
                              max="4"
                              min="0"
                              onChange={(event) => updateForm("personality", { ...form.personality, [trait.key]: Number(event.target.value) })}
                              type="range"
                              value={form.personality[trait.key]}
                            />
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <label className="field-label" htmlFor="dog-favorite">{copy.create.favorite}
                      <input id="dog-favorite" maxLength={120} onChange={(event) => updateForm("favorite", event.target.value)} placeholder={copy.create.favoritePlaceholder} value={form.favorite} />
                    </label>
                    <label className="field-label" htmlFor="dog-quirk">{copy.create.quirk}
                      <input id="dog-quirk" maxLength={120} onChange={(event) => updateForm("quirk", event.target.value)} placeholder={copy.create.quirkPlaceholder} value={form.quirk} />
                    </label>
                  </>
                )}
                {creationStep === 3 && (
                  <>
                    <label className="field-label" htmlFor="dog-met">{copy.create.met}
                      <textarea id="dog-met" maxLength={240} onChange={(event) => updateForm("met", event.target.value)} placeholder={copy.create.metPlaceholder} rows={2} value={form.met} />
                    </label>
                    <label className="field-label" htmlFor="dog-message">{copy.create.question}
                      <textarea id="dog-message" maxLength={240} onChange={(event) => updateForm("message", event.target.value)} placeholder={copy.create.questionPlaceholder} rows={2} value={form.message} />
                    </label>
                    <fieldset className="presence-fieldset">
                      <legend>{copy.create.statusTitle}</legend>
                      <label><input checked={form.presence === "here"} name="presence" onChange={() => updateForm("presence", "here")} type="radio" />{copy.create.here}</label>
                      <label><input checked={form.presence === "memory"} name="presence" onChange={() => updateForm("presence", "memory")} type="radio" />{copy.create.memory}</label>
                    </fieldset>
                    <p className="privacy-note"><span aria-hidden="true">✳</span>{copy.create.privacy}</p>
                  </>
                )}
                {notice && <p className="form-notice" role="status">{notice}</p>}
              </div>
              <div className="dialog-actions">
                {creationStep > 1 && <button className="text-link create-back" onClick={() => { setNotice(""); setCreationStep((step) => step - 1); }} type="button">← {copy.create.back}</button>}
                <button className="button" type="submit">
                  {creationStep === 3 ? copy.create.save : copy.create.next}<span aria-hidden="true">↗</span>
                </button>
                <button className="text-link" onClick={() => setIsCreating(false)} type="button">{copy.create.cancel}</button>
              </div>
            </form>
          </div>
        </div>
      </dialog>

      <div aria-live="polite" className="toast" role="status">{notice}</div>
      {profile && (
        <button className="delete-story" onClick={deleteStory} type="button">
          {copy.chat.delete}
        </button>
      )}
      </div>
    </>
  );
}
