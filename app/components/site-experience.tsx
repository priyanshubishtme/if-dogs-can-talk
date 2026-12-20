"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent, type ChangeEvent } from "react";
import { copy, rioAnswers } from "@/app/content";
import { DogIllustration } from "@/app/components/dog-illustration";
import { defaultDogIllustration, makeIllustration } from "@/app/lib/illustrate-image";

type Trait = "goofy" | "calm" | "clingy" | "independent";
type Presence = "here" | "memory";

type DogProfile = {
  name: string;
  look: string;
  personality: Record<Trait, number>;
  favorite: string;
  quirk: string;
  met: string;
  message: string;
  presence: Presence;
  illustration: string;
};

type WallStory = {
  name: string;
  note: string;
  presence: Presence;
};

type ChatMessage = {
  speaker: "you" | "dog";
  text: string;
};

const RIO_NAME = copy.wall.rioName;
const PROFILE_KEY = "if-dogs-can-talk:profile";
const WALL_KEY = "if-dogs-can-talk:wall";
const traitKeys: Trait[] = ["goofy", "calm", "clingy", "independent"];
const defaultTraits: Record<Trait, number> = {
  goofy: 3,
  calm: 2,
  clingy: 3,
  independent: 2,
};
const seriousDistressPattern =
  /\b(?:suicid(?:e|al)|kill myself|hurt myself|end my life|(?:don't|do not) want to live|(?:can't|cannot) go on|(?:can't|cannot) cope|want to die|feel hopeless|not safe|i(?:'m| am) (?:grieving|devastated|overwhelmed|struggling))\b/i;
const harmfulRequestPattern =
  /\b(?:hurt|harm|kill|poison|abuse|starve|neglect)\b/i;
const harmfulIntentPattern =
  /\b(?:how|tell|give|help|can|should|want|plan|way|method)\b/i;
const dogConversationPattern =
  /\b(?:dog|puppy|pup|you|your|we|us|our|walk|play|home|treat|cookie|food|sleep|safe|love|miss|memory|memories|remember|favourite|favorite|quirk|bark|tail|paw|day|life|follow|followed|chew)\b/i;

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

function createReply(profile: DogProfile, question: string) {
  if (seriousDistressPattern.test(question)) {
    return copy.chat.support;
  }
  if (harmfulRequestPattern.test(question) && harmfulIntentPattern.test(question)) {
    return copy.chat.boundary;
  }
  if (!dogConversationPattern.test(question)) {
    return copy.chat.offTopic;
  }

  const knownRioReply = profile.name === RIO_NAME ? rioAnswers[question] : undefined;
  if (knownRioReply) return knownRioReply;

  const details = [profile.favorite, profile.quirk, profile.look, profile.met]
    .map((detail) => detail.trim())
    .filter(Boolean);
  const strongestTrait = traitKeys.reduce(
    (strongest, trait) =>
      profile.personality[trait] > profile.personality[strongest] ? trait : strongest,
    traitKeys[0],
  );
  const traitNote =
    profile.personality[strongestTrait] >= 3 ? copy.chat.traitNotes[strongestTrait] : "";
  const addTraitNote = (reply: string) => (traitNote ? `${reply} ${traitNote}` : reply);

  if (profile.message.trim()) {
    return addTraitNote(copy.chat.replyFromMessage.replace("{message}", profile.message.trim()));
  }

  if (details.length) {
    return addTraitNote(copy.chat.replyFromFact.replace("{detail}", details[0]));
  }

  return addTraitNote(copy.chat.replyNoFacts);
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

export function SiteExperience() {
  const [profile, setProfile] = useState<DogProfile | null>(null);
  const [wall, setWall] = useState<WallStory[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [form, setForm] = useState<DogProfile>(blankProfile);
  const [isCreating, setIsCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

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
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isCreating && !dialog.open) dialog.showModal();
    if (!isCreating && dialog.open) dialog.close();
  }, [isCreating]);

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(".reveal");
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
    const moveDot = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      document.documentElement.style.setProperty("--pointer-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--pointer-y", `${event.clientY}px`);
      document.documentElement.classList.add("has-pointer");
    };
    window.addEventListener("pointermove", moveDot, { passive: true });
    return () => window.removeEventListener("pointermove", moveDot);
  }, []);

  const activeDog = profile ?? rioDemo;

  function openCreator() {
    setNotice("");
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
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile));
      setProfile(nextProfile);
      setMessages([]);
      setNotice(copy.chat.added);
      setIsCreating(false);
      window.requestAnimationFrame(() => {
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
        document.getElementById("talk")?.scrollIntoView({ behavior, block: "start" });
      });
    } catch (error) {
      console.error("Could not save the dog story on this device.", error);
      setNotice(copy.create.storageError);
    }
  }

  function askDog(text = question) {
    const nextQuestion = text.trim();
    if (!nextQuestion) return;
    setMessages((current) => [
      ...current,
      { speaker: "you", text: nextQuestion },
      { speaker: "dog", text: createReply(activeDog, nextQuestion) },
    ]);
    setQuestion("");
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
    const quote = activeDog.message.trim() || messages.findLast((message) => message.speaker === "dog")?.text || copy.rio.ending;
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

  function speakLastReply() {
    const latestReply = [...messages].reverse().find((message) => message.speaker === "dog")?.text;
    const text = latestReply || activeDog.message || copy.rio.letter;
    if (!("speechSynthesis" in window)) {
      setNotice(copy.chat.noSpeech);
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.88;
    utterance.pitch = 1.08;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (event) => {
      console.error("Browser speech synthesis failed.", event.error);
      setIsSpeaking(false);
      setNotice(copy.chat.speechError);
    };
    try {
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    } catch (error) {
      console.error("Could not start browser speech synthesis.", error);
      setNotice(copy.chat.speechError);
    }
  }

  function deleteStory() {
    if (!window.confirm(copy.chat.deleteConfirm)) return;
    window.speechSynthesis?.cancel();
    try {
      window.localStorage.removeItem(PROFILE_KEY);
      const nextWall = profile ? wall.filter((story) => story.name !== profile.name) : wall;
      if (nextWall.length) window.localStorage.setItem(WALL_KEY, JSON.stringify(nextWall));
      else window.localStorage.removeItem(WALL_KEY);
      setProfile(null);
      setWall(nextWall);
      setMessages([]);
      setNotice(copy.chat.deleted);
    } catch (error) {
      console.error("Could not delete the locally saved story.", error);
      setNotice(copy.create.storageError);
    }
  }

  return (
    <>
      <div aria-hidden="true" className="cursor-dot" />
      <header className="site-header">
        <a aria-label={copy.brand} className="wordmark" href="#top">
          <span aria-hidden="true" className="wordmark-mark">w</span>
          <span>{copy.brand}</span>
        </a>
        <nav aria-label={copy.nav.label} className="main-nav">
          <a href="#how">{copy.nav.how}</a>
          <a href="#wall">{copy.nav.wall}</a>
          <a href="#rio">{copy.nav.rio}</a>
          <button className="button button-small" onClick={openCreator} type="button">
            {profile ? profile.name : copy.nav.cta}
            <span aria-hidden="true">↗</span>
          </button>
        </nav>
      </header>

      <main id="main">
        <section aria-labelledby="hero-title" className="hero-section" id="top">
          <div className="hero-copy">
            <p className="eyebrow"><span aria-hidden="true" />{copy.hero.eyebrow}</p>
            <h1 id="hero-title">{copy.hero.title}</h1>
            <p className="hero-intro">{copy.hero.intro}</p>
            <p className="hero-note">{copy.hero.note}</p>
            <div className="hero-actions">
              <button className="button" onClick={openCreator} type="button">
                {copy.hero.cta}<span aria-hidden="true">↗</span>
              </button>
              <a className="text-link" href="#how">{copy.hero.secondary}<span aria-hidden="true">↓</span></a>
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

        <section aria-labelledby="questions-title" className="questions-section section-pad" id="questions">
          <div className="questions-copy reveal">
            <p className="eyebrow"><span aria-hidden="true" />{copy.questions.eyebrow}</p>
            <h2 id="questions-title">{copy.questions.title}</h2>
            <p>{copy.questions.intro}</p>
            <button className="button button-light" onClick={openCreator} type="button">
              {copy.hero.cta}<span aria-hidden="true">↗</span>
            </button>
          </div>
          <div className="question-list">
            {copy.questions.prompts.map((prompt, index) => (
              <article className="question-card reveal" key={prompt.title}>
                <span className="question-index">0{index + 1}</span>
                <div>
                  <h3>{prompt.title}</h3>
                  <p>{prompt.hint}</p>
                </div>
                <span aria-hidden="true">✳</span>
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
            <p>{copy.film.intro}</p>
          </div>
          <div className="film-grid">
            <figure className="film-card film-card-large reveal">
              <Image
                alt={copy.film.walkAlt}
                className="film-image"
                height={600}
                src="/assets/illustrated/rio-walk.webp"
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
                src="/assets/illustrated/rio-close.webp"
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
                src="/assets/illustrated/rio-home.webp"
                unoptimized
                width={1000}
              />
              <figcaption><span>{copy.film.captions[2]}</span><span aria-hidden="true">↗</span></figcaption>
            </figure>
          </div>
        </section>

        <section aria-labelledby="chat-title" className="chat-section section-pad" id="talk">
          <div className="chat-intro reveal">
            <p className="eyebrow"><span aria-hidden="true" />{copy.chat.eyebrow}</p>
            <h2 id="chat-title">{profile ? `${activeDog.name}'s little corner.` : copy.chat.title}</h2>
            <p>
              {profile
                ? activeDog.presence === "memory"
                  ? copy.chat.memoryNote
                  : copy.chat.note
                : copy.chat.sampleNote}
            </p>
            {!profile && <span className="demo-label">{copy.chat.sample}</span>}
          </div>
          <div className="chat-card reveal">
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
              <span className="chat-local"><span aria-hidden="true" />{copy.chat.privateDemo}</span>
            </div>
            <div aria-live="polite" className="chat-messages" role="log">
              {messages.length === 0 ? (
                <div className="chat-welcome">
                  <span className="chat-dog-bubble">{activeDog.message || copy.chat.empty}</span>
                  <p>{copy.chat.promptsTitle}</p>
                  <div className="prompt-pills">
                    {copy.chat.questions.map((prompt) => (
                      <button key={prompt} onClick={() => askDog(prompt)} type="button">{prompt}</button>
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
            </div>
            <form
              className="chat-form"
              onSubmit={(event) => {
                event.preventDefault();
                askDog();
              }}
            >
              <label className="visually-hidden" htmlFor="chat-question">{copy.chat.customPlaceholder}</label>
              <input
                id="chat-question"
                maxLength={240}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder={copy.chat.customPlaceholder}
                value={question}
              />
              <button aria-label={copy.chat.send} className="send-button" type="submit">↗</button>
            </form>
            <div className="chat-actions">
              <button className="quiet-button" onClick={speakLastReply} type="button">
                <span aria-hidden="true">{isSpeaking ? "■" : "◖"}</span>
                {isSpeaking ? copy.chat.stop : copy.chat.speak}
              </button>
              <button className="quiet-button" onClick={saveKeepsake} type="button">
                <span aria-hidden="true">↓</span>{copy.chat.share}
              </button>
            </div>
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
              <div className="wall-rio-art"><DogIllustration /></div>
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
                  <button className="button button-small" onClick={profile ? addToWall : openCreator} type="button">
                    {profile ? copy.wall.add : copy.hero.cta}<span aria-hidden="true">↗</span>
                  </button>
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
              <div className="rio-hero-character" aria-hidden="true"><DogIllustration /></div>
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
          <p className="rio-ending reveal">{copy.rio.ending}</p>
        </section>

        <section aria-label={copy.finale.label} className="finale-section">
          <div className="finale-doodle" aria-hidden="true"><DogIllustration /></div>
          <p className="eyebrow"><span aria-hidden="true" />{copy.finale.eyebrow}</p>
          <h2>{copy.finale.title}</h2>
          <button className="button button-light" onClick={openCreator} type="button">{copy.hero.cta}<span aria-hidden="true">↗</span></button>
        </section>
      </main>

      <footer className="site-footer">
        <a className="wordmark" href="#top"><span aria-hidden="true" className="wordmark-mark">w</span><span>{copy.brand}</span></a>
        <p>{copy.footer.note}</p>
        <p>{copy.footer.privacy}</p>
      </footer>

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
        <div className="dialog-top">
          <div><p className="eyebrow"><span aria-hidden="true" />{copy.create.eyebrow}</p><h2 id="create-title">{copy.create.title}</h2><p>{copy.create.intro}</p></div>
          <button aria-label={copy.create.cancel} className="dialog-close" onClick={() => setIsCreating(false)} type="button">×</button>
        </div>
        <form className="create-form" onSubmit={saveProfile}>
          <label className="field-label" htmlFor="dog-name">{copy.create.name}
            <input id="dog-name" maxLength={48} onChange={(event) => updateForm("name", event.target.value)} placeholder={copy.create.namePlaceholder} required value={form.name} />
          </label>
          <label className="field-label" htmlFor="dog-look">{copy.create.look}
            <input id="dog-look" maxLength={120} onChange={(event) => updateForm("look", event.target.value)} placeholder={copy.create.lookPlaceholder} value={form.look} />
          </label>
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
          <label className="field-label" htmlFor="dog-met">{copy.create.met}
            <textarea id="dog-met" maxLength={240} onChange={(event) => updateForm("met", event.target.value)} placeholder={copy.create.metPlaceholder} rows={2} value={form.met} />
          </label>
          <label className="field-label" htmlFor="dog-message">{copy.create.question}
            <textarea id="dog-message" maxLength={240} onChange={(event) => updateForm("message", event.target.value)} placeholder={copy.create.questionPlaceholder} rows={2} value={form.message} />
          </label>
          <div className="field-label photo-field">
            <label htmlFor="dog-photo">{copy.create.photo}</label>
            <p>{copy.create.photoHint}</p>
            <input accept="image/*" id="dog-photo" onChange={handlePhotoChange} type="file" />
            {form.illustration && <Image alt={copy.create.portraitAlt.replace("{name}", form.name || copy.create.namePlaceholder)} className="photo-preview" height={180} src={form.illustration} unoptimized width={240} />}
          </div>
          <fieldset className="presence-fieldset">
            <legend>{copy.create.statusTitle}</legend>
            <label><input checked={form.presence === "here"} name="presence" onChange={() => updateForm("presence", "here")} type="radio" />{copy.create.here}</label>
            <label><input checked={form.presence === "memory"} name="presence" onChange={() => updateForm("presence", "memory")} type="radio" />{copy.create.memory}</label>
          </fieldset>
          <p className="privacy-note"><span aria-hidden="true">✳</span>{copy.create.privacy}</p>
          {notice && <p className="form-notice" role="status">{notice}</p>}
          <div className="dialog-actions">
            <button className="button" type="submit">{copy.create.save}<span aria-hidden="true">↗</span></button>
            <button className="text-link" onClick={() => setIsCreating(false)} type="button">{copy.create.cancel}</button>
          </div>
        </form>
      </dialog>

      <div aria-live="polite" className="toast" role="status">{notice}</div>
      {profile && (
        <button className="delete-story" onClick={deleteStory} type="button">
          {copy.chat.delete}
        </button>
      )}
    </>
  );
}
