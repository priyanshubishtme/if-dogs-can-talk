"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { CustomDogAvatar, TennisBall } from "@/app/components/dog-characters";
import { SiteNav } from "@/app/components/site-nav";
import { playDogSound, speakAsDog, stopDogSpeech } from "@/app/lib/dog-audio";
import {
  ACCENT_SWATCHES,
  ACCESSORY_COLORS,
  BACKDROP_THEMES,
  BREED_PRESETS,
  COAT_SWATCHES,
  TRAIT_KEYS,
  VOICE_PRESETS,
  createBlankProfile,
  createRandomProfile,
  deleteDogFromKennel,
  getDogArchetype,
  loadKennel,
  loadSavedProfile,
  loadSavedWall,
  saveDogToKennel,
  saveWallToStorage,
  type BackdropTheme,
  type BodyStyle,
  type DogAppearance,
  type DogMood,
  type DogProfile,
  type EarStyle,
  type ExpressionStyle,
  type FurStyle,
  type HeadAccessory,
  type MarkingStyle,
  type NeckAccessory,
  type TailStyle,
  type Trait,
  type VoiceStyle,
  type WallStory,
} from "@/app/lib/dog-types";
import { drawKeepsakeFromSvgElement, sampleCoatPaletteFromFile } from "@/app/lib/illustrate-image";

const FUR_OPTIONS: Array<{ id: FurStyle; label: string }> = [
  { id: "shaggy", label: "Shaggy" },
  { id: "fluffy", label: "Fluffy" },
  { id: "smooth", label: "Smooth" },
  { id: "curly", label: "Curly" },
  { id: "scruffy", label: "Scruffy" },
];
const EAR_OPTIONS: Array<{ id: EarStyle; label: string }> = [
  { id: "floppy", label: "Floppy" },
  { id: "perky", label: "Perky" },
  { id: "halfflop", label: "Half-Flop" },
  { id: "button", label: "Folded" },
  { id: "shaggy", label: "Long Shaggy" },
  { id: "teddy", label: "Teddy Round" },
];
const TAIL_OPTIONS: Array<{ id: TailStyle; label: string }> = [
  { id: "plume", label: "Plume" },
  { id: "curly", label: "Curly Puff" },
  { id: "long", label: "Long Swish" },
  { id: "bushy", label: "Bushy Fox" },
  { id: "nub", label: "Tiny Nub" },
];
const BODY_OPTIONS: Array<{ id: BodyStyle; label: string }> = [
  { id: "puppy", label: "Tiny Pup" },
  { id: "buddy", label: "Classic" },
  { id: "sausage", label: "Long Boi" },
  { id: "floof", label: "Chonk Floof" },
];
const MARKING_OPTIONS: Array<{ id: MarkingStyle; label: string }> = [
  { id: "solid", label: "Solid" },
  { id: "chest", label: "Chest Patch" },
  { id: "spots", label: "Spotted" },
  { id: "tuxedo", label: "Tuxedo" },
  { id: "brows", label: "Tan Brows" },
  { id: "patch", label: "Eye Patch" },
  { id: "socks", label: "White Socks" },
];
const EXPRESSION_OPTIONS: Array<{ id: ExpressionStyle; label: string }> = [
  { id: "happy", label: "Happy Arcs" },
  { id: "puppyeyes", label: "Puppy Eyes" },
  { id: "sparkle", label: "Sparkle" },
  { id: "wink", label: "Wink" },
  { id: "derpy", label: "Tongue Out" },
  { id: "sleepy", label: "Sleepy Sweet" },
];
const NECK_OPTIONS: Array<{ id: NeckAccessory; label: string }> = [
  { id: "leash", label: "Leash" },
  { id: "collar", label: "Collar" },
  { id: "bandana", label: "Bandana" },
  { id: "bowtie", label: "Bowtie" },
  { id: "scarf", label: "Scarf" },
  { id: "tag", label: "Heart Tag" },
  { id: "bell", label: "Little Bell" },
  { id: "none", label: "None" },
];
const HEAD_OPTIONS: Array<{ id: HeadAccessory; label: string }> = [
  { id: "none", label: "None" },
  { id: "glasses", label: "Cool Shades" },
  { id: "roundglasses", label: "Round Glasses" },
  { id: "partyhat", label: "Party Hat" },
  { id: "crown", label: "Tiny Crown" },
  { id: "flower", label: "Flower" },
  { id: "buckethat", label: "Bucket Hat" },
];
const TRAIT_META: Record<Trait, { label: string; low: string; high: string }> = {
  goofy: { label: "Goofy Energy", low: "Dignified", high: "Pure Chaos" },
  calm: { label: "Calm & Cozy", low: "Zoomies", high: "Sofa Cloud" },
  clingy: { label: "Velcro Level", low: "Solo", high: "Shadow Mode" },
  independent: { label: "Explorer Spirit", low: "Homebody", high: "Tiny Wolf" },
  foodie: { label: "Snack Radar", low: "Polite", high: "Cheese Thief" },
  brave: { label: "Bravery", low: "Shy Bean", high: "Yard Captain" },
};
const FAV_CHIPS = ["Walks", "Tennis balls", "Belly rubs", "Cookies", "Sunny windows", "Car rides", "Cheese", "Blanket forts", "Squeaky toys"];
const QUIRK_CHIPS = [
  "Steals one left sock",
  "Happy tippy-taps before dinner",
  "45° head-tilt at every question",
  "Snores like a tiny tractor",
  "Guards the fridge bravely",
];

function darkenHex(hex: string): string {
  const c = hex.replace("#", "");
  if (c.length !== 6) return "#A57C47";
  const r = Math.max(0, Math.round(parseInt(c.slice(0, 2), 16) * 0.78));
  const g = Math.max(0, Math.round(parseInt(c.slice(2, 4), 16) * 0.78));
  const b = Math.max(0, Math.round(parseInt(c.slice(4, 6), 16) * 0.78));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

export function MeetStudio() {
  const router = useRouter();
  const [kennel, setKennel] = useState<DogProfile[]>([]);
  const [form, setForm] = useState<DogProfile>(createBlankProfile);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [mood, setMood] = useState<DogMood>("happy");
  const [bubble, setBubble] = useState("Hi! Pick a breed preset or build me from scratch!");
  const [pinToWall, setPinToWall] = useState(true);
  const [newTrigger, setNewTrigger] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [toast, setToast] = useState("");
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const k = loadKennel();
      setKennel(k);
      const saved = loadSavedProfile();
      if (saved) {
        setForm(saved);
        setBubble(`Welcome back! Editing ${saved.name} — or hit "+ New Dog" to add another!`);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => () => stopDogSpeech(), []);

  const archetype = getDogArchetype(form.personality);
  const stageTheme = BACKDROP_THEMES[form.appearance.backdrop] ?? BACKDROP_THEMES.blush;

  function ping(nextMood: DogMood, line: string, sound: "boop" | "heart" | "yap" | "treat" = "boop") {
    playDogSound(sound, true);
    setMood(nextMood);
    setBubble(line);
    window.setTimeout(() => setMood("idle"), 1600);
  }

  function updateApp<K extends keyof DogAppearance>(key: K, value: DogAppearance[K], quip?: string) {
    setForm((c) => ({ ...c, appearance: { ...c.appearance, [key]: value } }));
    if (quip) ping("excited", quip, "boop");
  }

  function applyPreset(id: string) {
    const p = BREED_PRESETS.find((b) => b.id === id);
    if (!p) return;
    setForm((c) => ({ ...c, breedOrTag: c.breedOrTag || p.tag, appearance: { ...p.appearance } }));
    ping("playful", `${p.label} style unlocked!`, "yap");
  }

  function startNewDog() {
    setForm(createBlankProfile());
    setStep(1);
    ping("happy", "Blank canvas! Who are we creating?", "boop");
  }

  function selectFromKennel(dog: DogProfile) {
    setForm(dog);
    ping("excited", `Loaded ${dog.name}!`, "heart");
  }

  function removeDog(id: string) {
    if (!window.confirm("Delete this dog from your local kennel?")) return;
    const next = deleteDogFromKennel(id);
    setKennel(next);
    setForm(next[0] ?? createBlankProfile());
    setToast("Removed from your local kennel.");
  }

  function updateTrait(key: Trait, value: number) {
    setForm((c) => ({ ...c, personality: { ...c.personality, [key]: value } }));
  }

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setToast("Choose an image file.");
      input.value = "";
      return;
    }
    try {
      const m = await sampleCoatPaletteFromFile(file);
      setForm((c) => ({ ...c, appearance: { ...c.appearance, coatColor: m.coat, shadeColor: m.shade } }));
      ping("excited", `Matched "${m.label}" locally!`, "treat");
      setToast(`Matched "${m.label}" — photo discarded locally.`);
    } catch {
      setToast("Could not read that photo.");
    } finally {
      input.value = "";
    }
  }

  function testVoice(v: VoiceStyle = form.voiceStyle, pitch = form.voicePitch, rate = form.voiceRate) {
    setMood("speaking");
    const sample = VOICE_PRESETS[v].sample;
    setBubble(sample);
    speakAsDog(sample, v, {
      pitch,
      rate,
      onEnd: () => setMood("idle"),
      onError: () => {
        setMood("idle");
        setToast("Browser voice preview unavailable.");
      },
    });
  }

  function addMemory() {
    if (!newTrigger.trim() || !newAnswer.trim()) {
      setToast("Add both a keyword/question and an answer.");
      return;
    }
    setForm((c) => ({
      ...c,
      taughtMemories: [
        ...c.taughtMemories,
        { id: `tm-${Date.now()}`, trigger: newTrigger.trim(), answer: newAnswer.trim() },
      ].slice(0, 20),
    }));
    setNewTrigger("");
    setNewAnswer("");
    ping("love", "Saved that memory in my brain!", "heart");
  }

  async function downloadKeepsake() {
    const name = form.name.trim() || "Good Dog";
    const quote = form.message.trim() || form.quirk.trim() || archetype.subtitle;
    try {
      const blob = await drawKeepsakeFromSvgElement({ ...form, name }, quote, svgRef.current);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-keepsake.png`;
      document.body.append(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setToast("Keepsake postcard downloaded!");
      playDogSound("heart", true);
    } catch {
      setToast("Could not create keepsake image.");
    }
  }

  function commitSave(goTo: "chat" | "call") {
    const trimmed = form.name.trim();
    if (!trimmed) {
      setStep(1);
      setToast("Give your dog a name first!");
      return;
    }
    const finalDog: DogProfile = {
      ...form,
      id: form.id && form.id !== "dog-draft" ? form.id : `dog-${Date.now()}`,
      name: trimmed,
      look: form.look.trim() || `${form.appearance.furStyle} coat, ${form.appearance.earStyle} ears`,
    };
    if (!saveDogToKennel(finalDog)) {
      setToast("Browser storage could not save your dog.");
      return;
    }
    if (pinToWall) {
      const wall = loadSavedWall();
      const entry: WallStory = {
        id: finalDog.id,
        name: finalDog.name,
        note: finalDog.message || finalDog.quirk || finalDog.favorite || `${archetype.title} · ${finalDog.name}`,
        presence: finalDog.presence,
        appearance: finalDog.appearance,
        tag: finalDog.breedOrTag,
      };
      saveWallToStorage([entry, ...wall.filter((w) => w.id !== entry.id)].slice(0, 10));
    }
    playDogSound("heart", true);
    router.push(goTo === "call" ? "/talk?dog=custom&tab=call" : "/talk?dog=custom");
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    if (step < 3) {
      if (step === 1 && !form.name.trim()) {
        setToast("Give your dog a name first!");
        return;
      }
      setStep((s) => (s + 1) as 1 | 2 | 3);
      return;
    }
    commitSave("chat");
  }

  return (
    <div className="dbm-site">
      <SiteNav active="meet" savedDogName={form.name || null} />

      <main className="studio-main" id="main">
        {/* Saved Kennel Bar */}
        {kennel.length > 0 && (
          <div className="kennel-bar">
            <span className="kennel-label">YOUR KENNEL ({kennel.length})</span>
            <div className="kennel-chips">
              {kennel.map((dog) => (
                <div className={`kennel-chip${form.id === dog.id ? " is-on" : ""}`} key={dog.id}>
                  <button onClick={() => selectFromKennel(dog)} type="button">
                    <span className="kennel-dot" style={{ background: dog.appearance.coatColor }} />
                    {dog.name}
                  </button>
                  <button aria-label={`Delete ${dog.name}`} className="kennel-del" onClick={() => removeDog(dog.id)} type="button">×</button>
                </div>
              ))}
              <button className="mini-pill" onClick={startNewDog} type="button">+ New Dog</button>
            </div>
          </div>
        )}

        <div className="studio-shell meet-shell">
          {/* LEFT LIVE CHARACTER STAGE */}
          <aside
            className={`studio-stage${stageTheme.dark ? " stage-is-dark" : ""}`}
            style={{ background: stageTheme.bg, color: stageTheme.ink }}
          >
            <div className="stage-top-row">
              <span className="stage-badge" style={{ color: stageTheme.ink }}>0{step} / 03 · LIVE STUDIO</span>
              <button
                className="mini-pill"
                onClick={() => {
                  const r = createRandomProfile(form.name.trim());
                  setForm(r);
                  ping("playful", `Ta-da! Meet ${r.name}!`, "yap");
                }}
                type="button"
              >
                ✦ Surprise Me
              </button>
            </div>

            <div className="stage-circle-wrap">
              <div className="stage-ring-outer" style={{ background: stageTheme.ring }}>
                <div className="stage-ring-inner" style={{ background: stageTheme.ringInner }}>
                  <button
                    aria-label="Boop your dog"
                    className="stage-dog-btn"
                    onClick={() => ping("excited", `BOOP! ${form.name || "Your pup"} loves that!`, "boop")}
                    type="button"
                  >
                    <CustomDogAvatar
                      appearance={form.appearance}
                      className="stage-dog-svg"
                      mood={mood}
                      name={form.name || "your dog"}
                      svgRef={svgRef}
                    />
                  </button>
                </div>
              </div>
              <TennisBall className="stage-ball" variant="yellow" />
            </div>

            <div className="archetype-pill">{archetype.title}</div>

            <div className="stage-speech" role="status">
              <strong>{form.name.trim() || "Your Dog"}</strong>
              <span>“{bubble}”</span>
            </div>

            <div className="stage-quick-bar">
              <button onClick={() => ping("excited", "BOOP! *tiny sneeze*", "boop")} type="button">Boop</button>
              <button onClick={() => ping("love", "Ohhh right behind the ear!", "heart")} type="button">Pet</button>
              <button onClick={() => ping("playful", "Throw the ball! Throw it!", "yap")} type="button">Play</button>
              <button onClick={() => testVoice()} type="button">Hear Voice</button>
            </div>

            <p className="stage-privacy" style={{ color: stageTheme.dark ? "rgba(248,243,230,0.75)" : undefined }}>
              100% private in your browser · zero API · zero uploads
            </p>
          </aside>

          {/* RIGHT 3-STEP BUILDER */}
          <section className="studio-panel">
            <div className="studio-heading">
              <p className="studio-eyebrow">MEET YOUR DOG</p>
              <h1>{step === 1 ? "BUILD THEIR LOOK" : step === 2 ? "SOUL, VOICE & QUIRKS" : "MEMORIES & SAVE"}</h1>
              <p>{archetype.subtitle}</p>
            </div>

            <div className="step-tabs" role="tablist">
              {[
                { n: 1 as const, label: "01 Look & Style" },
                { n: 2 as const, label: "02 Soul & Voice" },
                { n: 3 as const, label: "03 Story & Save" },
              ].map((t) => (
                <button
                  aria-selected={step === t.n}
                  className={`step-tab${step === t.n ? " is-active" : ""}${step > t.n ? " is-done" : ""}`}
                  key={t.n}
                  onClick={() => setStep(t.n)}
                  role="tab"
                  type="button"
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form className="meet-form" onSubmit={handleFormSubmit}>
              {step === 1 && (
                <div className="form-stack">
                  <div className="form-row-2">
                    <label className="dbm-field" htmlFor="meet-name">
                      <span>DOG&apos;S NAME *</span>
                      <input id="meet-name" maxLength={48} onChange={(e) => setForm((c) => ({ ...c, name: e.target.value }))} placeholder="e.g. Mochi, Bruno, Rio" required value={form.name} />
                    </label>
                    <label className="dbm-field" htmlFor="meet-tag">
                      <span>BREED / NICKNAME</span>
                      <input id="meet-tag" maxLength={60} onChange={(e) => setForm((c) => ({ ...c, breedOrTag: e.target.value }))} placeholder="e.g. Cookie Detective" value={form.breedOrTag} />
                    </label>
                  </div>

                  {/* Quick Breed Presets */}
                  <div className="builder-group">
                    <span className="builder-label">1-CLICK STARTING PRESETS</span>
                    <div className="preset-grid">
                      {BREED_PRESETS.map((p) => (
                        <button className="preset-btn" key={p.id} onClick={() => applyPreset(p.id)} type="button">
                          <span className="preset-swatch" style={{ background: p.appearance.coatColor }} />
                          <span>{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Coat + Custom Picker + Accent */}
                  <div className="builder-group">
                    <span className="builder-label">COAT COLOR &amp; CUSTOM PICKER</span>
                    <div className="swatch-row">
                      {COAT_SWATCHES.map((s) => (
                        <button
                          aria-label={s.label}
                          aria-pressed={form.appearance.coatColor === s.coat}
                          className={`swatch-btn${form.appearance.coatColor === s.coat ? " is-selected" : ""}`}
                          key={s.id}
                          onClick={() => setForm((c) => ({ ...c, appearance: { ...c.appearance, coatColor: s.coat, shadeColor: s.shade } }))}
                          style={{ background: s.coat }}
                          title={s.label}
                          type="button"
                        />
                      ))}
                      <label className="color-picker-pill" title="Pick any custom coat color">
                        <input
                          onChange={(e) =>
                            setForm((c) => ({
                              ...c,
                              appearance: { ...c.appearance, coatColor: e.target.value, shadeColor: darkenHex(e.target.value) },
                            }))
                          }
                          type="color"
                          value={form.appearance.coatColor}
                        />
                        <span>Custom</span>
                      </label>
                    </div>
                  </div>

                  <div className="photo-sampler">
                    <div>
                      <strong>Match coat color from a photo (optional)</strong>
                      <span>Sampled locally on this device only — photo is immediately discarded.</span>
                    </div>
                    <label className="mini-pill upload-pill">
                      <input accept="image/*" hidden onChange={handlePhotoUpload} type="file" />
                      Sample Photo
                    </label>
                  </div>

                  <div className="builder-group">
                    <span className="builder-label">MARKING / ACCENT COLOR</span>
                    <div className="swatch-row swatch-sm">
                      {ACCENT_SWATCHES.map((a) => (
                        <button
                          aria-label={a.label}
                          className={`swatch-btn swatch-btn-sm${form.appearance.accentColor === a.hex ? " is-selected" : ""}`}
                          key={a.id}
                          onClick={() => updateApp("accentColor", a.hex)}
                          style={{ background: a.hex }}
                          title={a.label}
                          type="button"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="builder-group">
                    <span className="builder-label">FUR TEXTURE</span>
                    <div className="chip-grid">
                      {FUR_OPTIONS.map((o) => (
                        <button className={`choice-chip${form.appearance.furStyle === o.id ? " is-on" : ""}`} key={o.id} onClick={() => updateApp("furStyle", o.id)} type="button">{o.label}</button>
                      ))}
                    </div>
                  </div>

                  <div className="builder-group">
                    <span className="builder-label">EARS</span>
                    <div className="chip-grid">
                      {EAR_OPTIONS.map((o) => (
                        <button className={`choice-chip${form.appearance.earStyle === o.id ? " is-on" : ""}`} key={o.id} onClick={() => updateApp("earStyle", o.id)} type="button">{o.label}</button>
                      ))}
                    </div>
                  </div>

                  <div className="builder-group">
                    <span className="builder-label">TAIL</span>
                    <div className="chip-grid">
                      {TAIL_OPTIONS.map((o) => (
                        <button className={`choice-chip${form.appearance.tailStyle === o.id ? " is-on" : ""}`} key={o.id} onClick={() => updateApp("tailStyle", o.id)} type="button">{o.label}</button>
                      ))}
                    </div>
                  </div>

                  <div className="builder-group">
                    <span className="builder-label">BODY BUILD</span>
                    <div className="chip-grid">
                      {BODY_OPTIONS.map((o) => (
                        <button className={`choice-chip${form.appearance.bodyStyle === o.id ? " is-on" : ""}`} key={o.id} onClick={() => updateApp("bodyStyle", o.id)} type="button">{o.label}</button>
                      ))}
                    </div>
                  </div>

                  <div className="builder-group">
                    <span className="builder-label">COAT MARKING</span>
                    <div className="chip-grid">
                      {MARKING_OPTIONS.map((o) => (
                        <button className={`choice-chip${form.appearance.marking === o.id ? " is-on" : ""}`} key={o.id} onClick={() => updateApp("marking", o.id)} type="button">{o.label}</button>
                      ))}
                    </div>
                  </div>

                  <div className="builder-group">
                    <span className="builder-label">EYES &amp; EXPRESSION</span>
                    <div className="chip-grid">
                      {EXPRESSION_OPTIONS.map((o) => (
                        <button className={`choice-chip${form.appearance.expression === o.id ? " is-on" : ""}`} key={o.id} onClick={() => updateApp("expression", o.id)} type="button">{o.label}</button>
                      ))}
                    </div>
                  </div>

                  <div className="builder-group">
                    <span className="builder-label">NECKWEAR</span>
                    <div className="chip-grid">
                      {NECK_OPTIONS.map((o) => (
                        <button className={`choice-chip${form.appearance.accessory === o.id ? " is-on" : ""}`} key={o.id} onClick={() => updateApp("accessory", o.id)} type="button">{o.label}</button>
                      ))}
                    </div>
                  </div>

                  <div className="builder-group">
                    <span className="builder-label">HEADWEAR &amp; GLASSES</span>
                    <div className="chip-grid">
                      {HEAD_OPTIONS.map((o) => (
                        <button className={`choice-chip${form.appearance.headwear === o.id ? " is-on" : ""}`} key={o.id} onClick={() => updateApp("headwear", o.id, o.id === "crown" ? "Royalty reporting in!" : undefined)} type="button">{o.label}</button>
                      ))}
                    </div>
                  </div>

                  <div className="builder-group">
                    <span className="builder-label">ACCESSORY COLOR</span>
                    <div className="swatch-row swatch-sm">
                      {ACCESSORY_COLORS.map((c) => (
                        <button
                          aria-label={c.label}
                          className={`swatch-btn swatch-btn-sm${form.appearance.accessoryColor === c.hex ? " is-selected" : ""}`}
                          key={c.id}
                          onClick={() => updateApp("accessoryColor", c.hex)}
                          style={{ background: c.hex }}
                          title={c.label}
                          type="button"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="builder-group">
                    <span className="builder-label">STAGE &amp; CALL BACKDROP</span>
                    <div className="chip-grid">
                      {(Object.keys(BACKDROP_THEMES) as BackdropTheme[]).map((b) => (
                        <button
                          className={`choice-chip${form.appearance.backdrop === b ? " is-on" : ""}`}
                          key={b}
                          onClick={() => updateApp("backdrop", b)}
                          type="button"
                        >
                          {BACKDROP_THEMES[b].label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="form-stack">
                  <div className="builder-group">
                    <span className="builder-label">6 PERSONALITY SLIDERS</span>
                    <div className="sliders-stack">
                      {TRAIT_KEYS.map((key) => {
                        const meta = TRAIT_META[key];
                        return (
                          <label className="slider-card" htmlFor={`tr-${key}`} key={key}>
                            <div className="slider-head">
                              <strong>{meta.label}</strong>
                              <span>{form.personality[key]} / 4</span>
                            </div>
                            <input id={`tr-${key}`} max={4} min={0} onChange={(e) => updateTrait(key, Number(e.target.value))} type="range" value={form.personality[key]} />
                            <div className="slider-ends"><span>{meta.low}</span><span>{meta.high}</span></div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="builder-group">
                    <span className="builder-label">VOICE PRESET &amp; CUSTOM PITCH / SPEED</span>
                    <div className="voice-grid">
                      {(Object.keys(VOICE_PRESETS) as VoiceStyle[]).map((v) => {
                        const p = VOICE_PRESETS[v];
                        return (
                          <button
                            className={`voice-card${form.voiceStyle === v ? " is-on" : ""}`}
                            key={v}
                            onClick={() => {
                              setForm((c) => ({ ...c, voiceStyle: v, voicePitch: p.pitch, voiceRate: p.rate }));
                              testVoice(v, p.pitch, p.rate);
                            }}
                            type="button"
                          >
                            <strong>{p.label}</strong>
                            <span>{p.desc}</span>
                            <small>Tap to hear ◖</small>
                          </button>
                        );
                      })}
                    </div>

                    <div className="form-row-2">
                      <label className="slider-card" htmlFor="v-pitch">
                        <div className="slider-head"><strong>Pitch</strong><span>{form.voicePitch.toFixed(2)}×</span></div>
                        <input id="v-pitch" max={1.65} min={0.65} onChange={(e) => setForm((c) => ({ ...c, voicePitch: Number(e.target.value) }))} step={0.05} type="range" value={form.voicePitch} />
                      </label>
                      <label className="slider-card" htmlFor="v-rate">
                        <div className="slider-head"><strong>Speed</strong><span>{form.voiceRate.toFixed(2)}×</span></div>
                        <input id="v-rate" max={1.35} min={0.75} onChange={(e) => setForm((c) => ({ ...c, voiceRate: Number(e.target.value) }))} step={0.05} type="range" value={form.voiceRate} />
                      </label>
                    </div>
                  </div>

                  <div className="builder-group">
                    <label className="dbm-field" htmlFor="meet-fav">
                      <span>FAVOURITE THINGS</span>
                      <input id="meet-fav" maxLength={160} onChange={(e) => setForm((c) => ({ ...c, favorite: e.target.value }))} placeholder="Walks, cheese, sunny windows..." value={form.favorite} />
                    </label>
                    <div className="chip-grid">
                      {FAV_CHIPS.map((ch) => (
                        <button
                          className="suggest-chip"
                          key={ch}
                          onClick={() =>
                            setForm((c) => ({
                              ...c,
                              favorite: c.favorite.toLowerCase().includes(ch.toLowerCase()) ? c.favorite : c.favorite ? `${c.favorite}, ${ch}` : ch,
                            }))
                          }
                          type="button"
                        >
                          + {ch}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="builder-group">
                    <label className="dbm-field" htmlFor="meet-quirk">
                      <span>ONE LOVABLE QUIRK</span>
                      <input id="meet-quirk" maxLength={160} onChange={(e) => setForm((c) => ({ ...c, quirk: e.target.value }))} placeholder="The goofy habit only they do..." value={form.quirk} />
                    </label>
                    <div className="chip-grid">
                      {QUIRK_CHIPS.map((ch) => (
                        <button className="suggest-chip" key={ch} onClick={() => setForm((c) => ({ ...c, quirk: ch }))} type="button">
                          + {ch}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="form-stack">
                  <div className="presence-grid">
                    <button className={`presence-card${form.presence === "here" ? " is-on" : ""}`} onClick={() => setForm((c) => ({ ...c, presence: "here" }))} type="button">
                      <strong>Here with me</strong>
                      <span>Playful, silly, everyday best-friend energy</span>
                    </button>
                    <button className={`presence-card${form.presence === "memory" ? " is-on" : ""}`} onClick={() => setForm((c) => ({ ...c, presence: "memory" }))} type="button">
                      <strong>A memory I carry</strong>
                      <span>Gentle, warm, clearly imagined reflection</span>
                    </button>
                  </div>

                  <label className="dbm-field" htmlFor="meet-met">
                    <span>HOW DID YOUR STORY BEGIN?</span>
                    <textarea id="meet-met" maxLength={280} onChange={(e) => setForm((c) => ({ ...c, met: e.target.value }))} placeholder="A rescue shelter, a rainy evening, following you home..." rows={2} value={form.met} />
                  </label>

                  <label className="dbm-field" htmlFor="meet-msg">
                    <span>ONE LINE YOU IMAGINE THEY&apos;D WANT YOU TO HEAR</span>
                    <textarea id="meet-msg" maxLength={280} onChange={(e) => setForm((c) => ({ ...c, message: e.target.value }))} placeholder="e.g. Thank you for picking me up and loving me." rows={2} value={form.message} />
                  </label>

                  {/* Teach custom memories right inside /meet! */}
                  <div className="teach-box">
                    <span className="builder-label">TEACH CUSTOM MEMORIES (OPTIONAL)</span>
                    <p className="teach-hint">When you ask anything containing the keyword, {form.name || "your dog"} replies with your exact custom line!</p>
                    <div className="form-row-2">
                      <input className="mini-input" maxLength={60} onChange={(e) => setNewTrigger(e.target.value)} placeholder="Keyword (e.g. beach, birthday)" value={newTrigger} />
                      <input className="mini-input" maxLength={180} onChange={(e) => setNewAnswer(e.target.value)} placeholder="Their reply..." value={newAnswer} />
                    </div>
                    <button className="mini-pill" onClick={addMemory} type="button">+ Add Memory</button>
                    {form.taughtMemories.length > 0 && (
                      <ul className="taught-list">
                        {form.taughtMemories.map((m) => (
                          <li key={m.id}>
                            <span><strong>{m.trigger}</strong> → “{m.answer}”</span>
                            <button onClick={() => setForm((c) => ({ ...c, taughtMemories: c.taughtMemories.filter((x) => x.id !== m.id) }))} type="button">×</button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <label className="pin-check">
                    <input checked={pinToWall} onChange={(e) => setPinToWall(e.target.checked)} type="checkbox" />
                    <span>Pin {form.name.trim() || "my dog"} to my private local Wall of Dogs</span>
                  </label>

                  <div className="keepsake-box">
                    <div>
                      <strong>Download Official Good Dog Card (PNG)</strong>
                      <span>Includes your custom backdrop, archetype &amp; stat bars.</span>
                    </div>
                    <button className="mini-pill" onClick={downloadKeepsake} type="button">↓ Download PNG</button>
                  </div>
                </div>
              )}

              <div className="studio-actions">
                {step > 1 ? (
                  <button className="dbm-ghost-red" onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)} type="button">← Back</button>
                ) : (
                  <Link className="dbm-ghost-red" href="/">← Home</Link>
                )}

                <div className="studio-save-row">
                  {step === 3 && (
                    <button className="mini-pill" onClick={() => commitSave("call")} type="button">
                      Save &amp; Call Dog
                    </button>
                  )}
                  <button className="dbm-pill-cta dbm-pill-lg" type="submit">
                    <span>{step === 3 ? "SAVE & TALK" : "NEXT STEP"}</span>
                    <span aria-hidden="true" className="dbm-pill-dot">•</span>
                  </button>
                </div>
              </div>
            </form>
          </section>
        </div>
      </main>

      {toast && <div aria-live="polite" className="dbm-toast" role="status">{toast}</div>}
    </div>
  );
}
