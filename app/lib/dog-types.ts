export type Trait = "goofy" | "calm" | "clingy" | "independent" | "foodie" | "brave";
export type Presence = "here" | "memory";
export type FurStyle = "shaggy" | "smooth" | "curly" | "scruffy" | "fluffy";
export type EarStyle = "floppy" | "perky" | "button" | "shaggy" | "halfflop" | "teddy";
export type TailStyle = "plume" | "curly" | "long" | "nub" | "bushy";
export type BodyStyle = "puppy" | "buddy" | "sausage" | "floof";
export type MarkingStyle = "solid" | "chest" | "spots" | "tuxedo" | "brows" | "patch" | "socks";
export type ExpressionStyle = "happy" | "sparkle" | "sleepy" | "derpy" | "wink" | "puppyeyes";
export type NeckAccessory = "leash" | "collar" | "bandana" | "bowtie" | "tag" | "bell" | "scarf" | "none";
export type HeadAccessory = "none" | "glasses" | "roundglasses" | "partyhat" | "crown" | "flower" | "buckethat";
export type BackdropTheme = "blush" | "sky" | "cream" | "meadow" | "dusk" | "night";
export type VoiceStyle = "puppy" | "warm" | "sleepy" | "zoomie";

export type DogMood =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "happy"
  | "excited"
  | "love"
  | "mischief"
  | "sleepy"
  | "comfort"
  | "bark"
  | "tilt"
  | "playful"
  | "proud";

export type TaughtMemory = {
  id: string;
  trigger: string;
  answer: string;
};

export type DogAppearance = {
  coatColor: string;
  shadeColor: string;
  accentColor: string;
  furStyle: FurStyle;
  earStyle: EarStyle;
  tailStyle: TailStyle;
  bodyStyle: BodyStyle;
  marking: MarkingStyle;
  expression: ExpressionStyle;
  accessory: NeckAccessory;
  headwear: HeadAccessory;
  accessoryColor: string;
  backdrop: BackdropTheme;
};

export type DogProfile = {
  id: string;
  name: string;
  breedOrTag: string;
  look: string;
  appearance: DogAppearance;
  personality: Record<Trait, number>;
  voiceStyle: VoiceStyle;
  voicePitch: number;
  voiceRate: number;
  favorite: string;
  quirk: string;
  met: string;
  message: string;
  presence: Presence;
  taughtMemories: TaughtMemory[];
};

export type WallStory = {
  id: string;
  name: string;
  note: string;
  presence: Presence;
  appearance: DogAppearance;
  tag?: string;
};

export const PROFILE_KEY = "if-dogs-can-talk:profile";
export const DOGS_KEY = "if-dogs-can-talk:kennel";
export const ACTIVE_DOG_KEY = "if-dogs-can-talk:active-dog";
export const WALL_KEY = "if-dogs-can-talk:wall";

export const COAT_SWATCHES: Array<{ id: string; label: string; coat: string; shade: string }> = [
  { id: "cream", label: "Warm Cream", coat: "#F6F1E5", shade: "#DBD0BA" },
  { id: "white", label: "Cloud White", coat: "#FFFFFF", shade: "#DFE1E4" },
  { id: "golden", label: "Golden Honey", coat: "#F0C36E", shade: "#C9923F" },
  { id: "biscuit", label: "Biscuit Tan", coat: "#E4B27D", shade: "#B97F4B" },
  { id: "caramel", label: "Caramel Swirl", coat: "#CE9151", shade: "#9E642D" },
  { id: "rust", label: "Cinnamon Fox", coat: "#C96A44", shade: "#964628" },
  { id: "cocoa", label: "Cocoa Puff", coat: "#895A3E", shade: "#5E3B25" },
  { id: "silver", label: "Cloud Gray", coat: "#A9B2B8", shade: "#757F86" },
  { id: "slate", label: "Blue Merle", coat: "#708190", shade: "#4E5C69" },
  { id: "ink", label: "Midnight Pup", coat: "#3B3533", shade: "#221E1D" },
];

export const ACCENT_SWATCHES: Array<{ id: string; label: string; hex: string }> = [
  { id: "milk", label: "Milk White", hex: "#FFFDF6" },
  { id: "oat", label: "Warm Oat", hex: "#F2DFC0" },
  { id: "tan", label: "Biscuit Tan", hex: "#DFAC6F" },
  { id: "cocoa", label: "Cocoa", hex: "#6F462F" },
  { id: "charcoal", label: "Charcoal", hex: "#383230" },
  { id: "blush", label: "Soft Ginger", hex: "#D6825F" },
];

export const ACCESSORY_COLORS: Array<{ id: string; label: string; hex: string }> = [
  { id: "red", label: "Leash Red", hex: "#E02826" },
  { id: "sky", label: "Sky Blue", hex: "#3C93E6" },
  { id: "tennis", label: "Tennis Yellow", hex: "#EFE029" },
  { id: "blush", label: "Blush Pink", hex: "#EC8EA2" },
  { id: "navy", label: "Slate Navy", hex: "#284B6B" },
  { id: "mint", label: "Garden Green", hex: "#499B67" },
  { id: "lilac", label: "Lilac Pop", hex: "#9B7CE0" },
  { id: "orange", label: "Tangerine", hex: "#F07B32" },
];

export const BACKDROP_THEMES: Record<
  BackdropTheme,
  { label: string; bg: string; ring: string; ringInner: string; ink: string; dark?: boolean }
> = {
  blush: { label: "Blush Studio", bg: "#F3C6CC", ring: "rgba(255,255,255,0.28)", ringInner: "rgba(255,255,255,0.55)", ink: "#9E1C1B" },
  sky: { label: "Sky Park", bg: "#A5D2FA", ring: "rgba(255,255,255,0.26)", ringInner: "rgba(255,255,255,0.56)", ink: "#1F4463" },
  cream: { label: "Cream Paper", bg: "#F2EFE3", ring: "rgba(224,40,38,0.08)", ringInner: "rgba(255,255,255,0.88)", ink: "#B3201E" },
  meadow: { label: "Sunny Meadow", bg: "#CFE9C5", ring: "rgba(255,255,255,0.32)", ringInner: "rgba(255,255,255,0.62)", ink: "#245C36" },
  dusk: { label: "Rooftop Dusk", bg: "#F7D4AE", ring: "rgba(255,255,255,0.28)", ringInner: "rgba(255,255,255,0.54)", ink: "#8C3B1E" },
  night: { label: "Starry Night", bg: "#223447", ring: "rgba(255,255,255,0.08)", ringInner: "rgba(255,255,255,0.16)", ink: "#F8F3E6", dark: true },
};

export const DEFAULT_APPEARANCE: DogAppearance = {
  coatColor: "#F0C36E",
  shadeColor: "#C9923F",
  accentColor: "#FFFDF6",
  furStyle: "fluffy",
  earStyle: "floppy",
  tailStyle: "plume",
  bodyStyle: "puppy",
  marking: "chest",
  expression: "happy",
  accessory: "leash",
  headwear: "none",
  accessoryColor: "#E02826",
  backdrop: "blush",
};

export const RIO_APPEARANCE: DogAppearance = {
  coatColor: "#F3D9A4",
  shadeColor: "#D1AA6B",
  accentColor: "#FFFDF6",
  furStyle: "shaggy",
  earStyle: "floppy",
  tailStyle: "plume",
  bodyStyle: "puppy",
  marking: "chest",
  expression: "puppyeyes",
  accessory: "collar",
  headwear: "none",
  accessoryColor: "#E02826",
  backdrop: "dusk",
};

export const TRAIT_KEYS: Trait[] = ["goofy", "calm", "clingy", "independent", "foodie", "brave"];

export const DEFAULT_TRAITS: Record<Trait, number> = {
  goofy: 3,
  calm: 2,
  clingy: 3,
  independent: 2,
  foodie: 3,
  brave: 2,
};

export const VOICE_PRESETS: Record<
  VoiceStyle,
  { label: string; desc: string; pitch: number; rate: number; sample: string }
> = {
  puppy: {
    label: "Bright Puppy",
    desc: "Bouncy, curious & sweet",
    pitch: 1.36,
    rate: 1.05,
    sample: "Oh hi!! Did someone just say walk or cookie?!",
  },
  warm: {
    label: "Warm Buddy",
    desc: "Gentle, loyal & soothing",
    pitch: 1.04,
    rate: 0.94,
    sample: "Hey friend. Come sit beside me for a quiet minute.",
  },
  sleepy: {
    label: "Sleepy Grandpa",
    desc: "Cozy, slow & wise",
    pitch: 0.78,
    rate: 0.85,
    sample: "Wake me up only if cheese hits the kitchen floor.",
  },
  zoomie: {
    label: "Zoomie Gremlin",
    desc: "Fast, goofy & full throttle",
    pitch: 1.48,
    rate: 1.18,
    sample: "BOOP! TENNIS BALL! SOFA! LAP! RIGHT NOW!",
  },
};

export const RIO_PROFILE: DogProfile = {
  id: "rio",
  name: "Rio",
  breedOrTag: "Golden street pup",
  look: "A soft cream-and-golden puppy with floppy ears and bright curious eyes",
  appearance: RIO_APPEARANCE,
  personality: { goofy: 4, calm: 2, clingy: 3, independent: 2, foodie: 4, brave: 3 },
  voiceStyle: "puppy",
  voicePitch: 1.32,
  voiceRate: 1.02,
  favorite: "Walks, rooftop sunshine, sweets and cookies",
  quirk: "Chewing everything in reach and joining secret snack missions",
  met: "I followed my person home from the street and never looked back",
  message: "I was your partner in crime. You were my person.",
  presence: "memory",
  taughtMemories: [],
};

export const BREED_PRESETS: Array<{ id: string; label: string; tag: string; appearance: DogAppearance }> = [
  {
    id: "golden",
    label: "Golden Floof",
    tag: "Sunshine Retriever",
    appearance: { ...DEFAULT_APPEARANCE, coatColor: "#F0C36E", shadeColor: "#C9923F", furStyle: "fluffy", earStyle: "floppy", tailStyle: "plume", bodyStyle: "buddy", marking: "chest", expression: "happy", accessory: "bandana", accessoryColor: "#E02826", backdrop: "sky" },
  },
  {
    id: "shaggy",
    label: "Shaggy Hero",
    tag: "Mop-Head Sweetie",
    appearance: { ...DEFAULT_APPEARANCE, coatColor: "#FFFFFF", shadeColor: "#DFE1E4", furStyle: "shaggy", earStyle: "shaggy", tailStyle: "bushy", bodyStyle: "floof", marking: "solid", expression: "derpy", accessory: "leash", accessoryColor: "#E02826", backdrop: "cream" },
  },
  {
    id: "sausage",
    label: "Long Sausage",
    tag: "Couch Tunnel Expert",
    appearance: { ...DEFAULT_APPEARANCE, coatColor: "#895A3E", shadeColor: "#5E3B25", furStyle: "smooth", earStyle: "shaggy", tailStyle: "long", bodyStyle: "sausage", marking: "brows", accentColor: "#DFAC6F", expression: "sleepy", accessory: "collar", accessoryColor: "#EC8EA2", backdrop: "blush" },
  },
  {
    id: "shiba",
    label: "Perky Shiba",
    tag: "Toast Loaf",
    appearance: { ...DEFAULT_APPEARANCE, coatColor: "#CE9151", shadeColor: "#9E642D", furStyle: "fluffy", earStyle: "perky", tailStyle: "curly", bodyStyle: "buddy", marking: "tuxedo", accentColor: "#FFFDF6", expression: "wink", accessory: "scarf", accessoryColor: "#E02826", backdrop: "dusk" },
  },
  {
    id: "poodle",
    label: "Curly Cloud",
    tag: "Fancy Snuggle Puff",
    appearance: { ...DEFAULT_APPEARANCE, coatColor: "#F6F1E5", shadeColor: "#DBD0BA", furStyle: "curly", earStyle: "teddy", tailStyle: "curly", bodyStyle: "puppy", marking: "solid", expression: "sparkle", accessory: "bowtie", headwear: "flower", accessoryColor: "#EC8EA2", backdrop: "blush" },
  },
  {
    id: "beagle",
    label: "Spotty Beagle",
    tag: "Nose Detective",
    appearance: { ...DEFAULT_APPEARANCE, coatColor: "#E4B27D", shadeColor: "#B97F4B", furStyle: "smooth", earStyle: "floppy", tailStyle: "long", bodyStyle: "buddy", marking: "patch", accentColor: "#6F462F", expression: "puppyeyes", accessory: "tag", accessoryColor: "#3C93E6", backdrop: "meadow" },
  },
  {
    id: "husky",
    label: "Starry Husky",
    tag: "Dramatic Singer",
    appearance: { ...DEFAULT_APPEARANCE, coatColor: "#708190", shadeColor: "#4E5C69", furStyle: "fluffy", earStyle: "perky", tailStyle: "bushy", bodyStyle: "floof", marking: "tuxedo", accentColor: "#FFFDF6", expression: "sparkle", accessory: "collar", accessoryColor: "#3C93E6", backdrop: "night" },
  },
  {
    id: "rio",
    label: "Street Pup Rio",
    tag: "Rooftop Legend",
    appearance: { ...RIO_APPEARANCE },
  },
];

export function getDogArchetype(p: Record<Trait, number>): { title: string; subtitle: string } {
  if (p.foodie >= 4 && p.goofy >= 3) {
    return { title: "Turbo Cookie Detective", subtitle: "Can hear a biscuit wrapper from two zip codes away." };
  }
  if (p.clingy >= 4 && p.calm >= 3) {
    return { title: "Velcro Snuggle CEO", subtitle: "Official foot-warmer and full-time lap supervisor." };
  }
  if (p.calm >= 4 && p.independent >= 3) {
    return { title: "Couch Philosopher", subtitle: "Very wise. Mostly thinks about sunbeams and naps." };
  }
  if (p.brave >= 4 && p.goofy >= 3) {
    return { title: "Neighborhood Patrol Captain", subtitle: "Brave protector against pigeons and suspicious leaves." };
  }
  if (p.foodie >= 4) {
    return { title: "Kitchen Quality Inspector", subtitle: "Stands politely by your knee waiting for cheese taxes." };
  }
  if (p.goofy >= 4) {
    return { title: "Certified Zoomie Gremlin", subtitle: "Runs on pure joy, tennis balls, and 1.5 brain cells." };
  }
  if (p.clingy >= 4) {
    return { title: "Professional Best Shadow", subtitle: "Wherever you walk, tiny paws politely follow." };
  }
  if (p.independent >= 4) {
    return { title: "Cool Window Watcher", subtitle: "Acts mysterious for 5 seconds, then steals a belly rub." };
  }
  return { title: "Certified Good Dog", subtitle: "Warm heart, soft ears, undefeated greeting skills." };
}

export function createBlankProfile(): DogProfile {
  return {
    id: "dog-draft",
    name: "",
    breedOrTag: "",
    look: "",
    appearance: { ...DEFAULT_APPEARANCE },
    personality: { ...DEFAULT_TRAITS },
    voiceStyle: "puppy",
    voicePitch: VOICE_PRESETS.puppy.pitch,
    voiceRate: VOICE_PRESETS.puppy.rate,
    favorite: "",
    quirk: "",
    met: "",
    message: "",
    presence: "here",
    taughtMemories: [],
  };
}

export function createRandomProfile(seedName = ""): DogProfile {
  const names = ["Mochi", "Bruno", "Peanut", "Waffles", "Daisy", "Biscuit", "Noodle", "Toto", "Sunny", "Pip", "Kulfi", "Oreo"];
  const favs = [
    "Tennis balls and sunny doorsteps",
    "Car rides with the window cracked",
    "Cheese crumbs and belly rubs",
    "Squeaky ducks and long evening walks",
    "Fresh laundry piles and peanut butter",
  ];
  const quirks = [
    "Steals exactly one left sock every morning",
    "Does a happy tap-dance before dinner",
    "Tilts head at 45 degrees when you say walk",
    "Carries a shoe to the door as a greeting gift",
    "Snores louder than anyone else in the house",
  ];
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const preset = pick(BREED_PRESETS);
  const acc = pick(ACCESSORY_COLORS);
  const voiceStyle = pick<VoiceStyle>(["puppy", "warm", "sleepy", "zoomie"]);
  const head = pick<HeadAccessory>(["none", "none", "glasses", "roundglasses", "partyhat", "crown", "flower", "buckethat"]);
  const chosenBackdrop = pick<BackdropTheme>(["blush", "sky", "cream", "meadow", "dusk", "night"]);

  return {
    id: "dog-draft",
    name: seedName || pick(names),
    breedOrTag: preset.tag,
    look: preset.label,
    appearance: { ...preset.appearance, accessoryColor: acc.hex, headwear: head, backdrop: chosenBackdrop },
    personality: {
      goofy: 1 + Math.floor(Math.random() * 4),
      calm: 1 + Math.floor(Math.random() * 4),
      clingy: 1 + Math.floor(Math.random() * 4),
      independent: Math.floor(Math.random() * 4),
      foodie: 2 + Math.floor(Math.random() * 3),
      brave: 1 + Math.floor(Math.random() * 4),
    },
    voiceStyle,
    voicePitch: VOICE_PRESETS[voiceStyle].pitch,
    voiceRate: VOICE_PRESETS[voiceStyle].rate,
    favorite: pick(favs),
    quirk: pick(quirks),
    met: "",
    message: "",
    presence: "here",
    taughtMemories: [],
  };
}

function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}
function isOneOf<T extends string>(value: unknown, options: readonly T[]): value is T {
  return typeof value === "string" && (options as readonly string[]).includes(value);
}
function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function normalizeStoredProfile(value: unknown): DogProfile | null {
  if (!value || typeof value !== "object") return null;
  const c = value as Record<string, unknown>;
  if (typeof c.name !== "string" || !c.name.trim()) return null;

  const rt = (c.personality ?? {}) as Record<string, unknown>;
  const personality: Record<Trait, number> = {
    goofy: typeof rt.goofy === "number" ? Math.round(clamp(rt.goofy, 0, 4)) : DEFAULT_TRAITS.goofy,
    calm: typeof rt.calm === "number" ? Math.round(clamp(rt.calm, 0, 4)) : DEFAULT_TRAITS.calm,
    clingy: typeof rt.clingy === "number" ? Math.round(clamp(rt.clingy, 0, 4)) : DEFAULT_TRAITS.clingy,
    independent: typeof rt.independent === "number" ? Math.round(clamp(rt.independent, 0, 4)) : DEFAULT_TRAITS.independent,
    foodie: typeof rt.foodie === "number" ? Math.round(clamp(rt.foodie, 0, 4)) : DEFAULT_TRAITS.foodie,
    brave: typeof rt.brave === "number" ? Math.round(clamp(rt.brave, 0, 4)) : DEFAULT_TRAITS.brave,
  };

  const ra = (c.appearance ?? {}) as Record<string, unknown>;
  const appearance: DogAppearance = {
    coatColor: isHexColor(ra.coatColor) ? ra.coatColor : DEFAULT_APPEARANCE.coatColor,
    shadeColor: isHexColor(ra.shadeColor) ? ra.shadeColor : DEFAULT_APPEARANCE.shadeColor,
    accentColor: isHexColor(ra.accentColor) ? ra.accentColor : DEFAULT_APPEARANCE.accentColor,
    furStyle: isOneOf(ra.furStyle, ["shaggy", "smooth", "curly", "scruffy", "fluffy"]) ? ra.furStyle : DEFAULT_APPEARANCE.furStyle,
    earStyle: isOneOf(ra.earStyle, ["floppy", "perky", "button", "shaggy", "halfflop", "teddy"]) ? ra.earStyle : DEFAULT_APPEARANCE.earStyle,
    tailStyle: isOneOf(ra.tailStyle, ["plume", "curly", "long", "nub", "bushy"]) ? ra.tailStyle : DEFAULT_APPEARANCE.tailStyle,
    bodyStyle: isOneOf(ra.bodyStyle, ["puppy", "buddy", "sausage", "floof"]) ? ra.bodyStyle : DEFAULT_APPEARANCE.bodyStyle,
    marking: isOneOf(ra.marking, ["solid", "chest", "spots", "tuxedo", "brows", "patch", "socks"]) ? ra.marking : DEFAULT_APPEARANCE.marking,
    expression: isOneOf(ra.expression, ["happy", "sparkle", "sleepy", "derpy", "wink", "puppyeyes"]) ? ra.expression : DEFAULT_APPEARANCE.expression,
    accessory: isOneOf(ra.accessory, ["leash", "collar", "bandana", "bowtie", "tag", "bell", "scarf", "none"]) ? ra.accessory : DEFAULT_APPEARANCE.accessory,
    headwear: isOneOf(ra.headwear, ["none", "glasses", "roundglasses", "partyhat", "crown", "flower", "buckethat"]) ? ra.headwear : "none",
    accessoryColor: isHexColor(ra.accessoryColor) ? ra.accessoryColor : DEFAULT_APPEARANCE.accessoryColor,
    backdrop: isOneOf(ra.backdrop, ["blush", "sky", "cream", "meadow", "dusk", "night"]) ? ra.backdrop : "blush",
  };

  const voiceStyle: VoiceStyle = isOneOf(c.voiceStyle, ["puppy", "warm", "sleepy", "zoomie"]) ? c.voiceStyle : "puppy";
  const taughtRaw = Array.isArray(c.taughtMemories) ? c.taughtMemories : [];
  const taughtMemories: TaughtMemory[] = taughtRaw
    .map((m, idx): TaughtMemory | null => {
      if (!m || typeof m !== "object") return null;
      const obj = m as Record<string, unknown>;
      if (typeof obj.trigger !== "string" || typeof obj.answer !== "string") return null;
      if (!obj.trigger.trim() || !obj.answer.trim()) return null;
      return {
        id: typeof obj.id === "string" ? obj.id : `tm-${idx}`,
        trigger: obj.trigger.trim().slice(0, 80),
        answer: obj.answer.trim().slice(0, 260),
      };
    })
    .filter((x): x is TaughtMemory => x !== null)
    .slice(0, 20);

  return {
    id: typeof c.id === "string" && c.id && c.id !== "dog-draft" ? c.id : `dog-${c.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    name: c.name.trim().slice(0, 48),
    breedOrTag: typeof c.breedOrTag === "string" ? c.breedOrTag.slice(0, 60) : "",
    look: typeof c.look === "string" ? c.look.slice(0, 120) : "",
    appearance,
    personality,
    voiceStyle,
    voicePitch: typeof c.voicePitch === "number" ? clamp(c.voicePitch, 0.6, 1.7) : VOICE_PRESETS[voiceStyle].pitch,
    voiceRate: typeof c.voiceRate === "number" ? clamp(c.voiceRate, 0.7, 1.4) : VOICE_PRESETS[voiceStyle].rate,
    favorite: typeof c.favorite === "string" ? c.favorite.slice(0, 160) : "",
    quirk: typeof c.quirk === "string" ? c.quirk.slice(0, 160) : "",
    met: typeof c.met === "string" ? c.met.slice(0, 280) : "",
    message: typeof c.message === "string" ? c.message.slice(0, 280) : "",
    presence: c.presence === "memory" ? "memory" : "here",
    taughtMemories,
  };
}

export function loadKennel(): DogProfile[] {
  try {
    const raw = window.localStorage.getItem(DOGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const list = parsed.map(normalizeStoredProfile).filter((x): x is DogProfile => x !== null);
        if (list.length) return list;
      }
    }
    const legacy = window.localStorage.getItem(PROFILE_KEY);
    if (legacy) {
      const single = normalizeStoredProfile(JSON.parse(legacy));
      if (single) return [single];
    }
    return [];
  } catch {
    return [];
  }
}

export function loadSavedProfile(): DogProfile | null {
  try {
    const kennel = loadKennel();
    if (!kennel.length) return null;
    const activeId = window.localStorage.getItem(ACTIVE_DOG_KEY);
    return kennel.find((d) => d.id === activeId) ?? kennel[0];
  } catch {
    return null;
  }
}

export function saveDogToKennel(profile: DogProfile): boolean {
  try {
    const current = loadKennel();
    const next = [profile, ...current.filter((d) => d.id !== profile.id)].slice(0, 10);
    window.localStorage.setItem(DOGS_KEY, JSON.stringify(next));
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    window.localStorage.setItem(ACTIVE_DOG_KEY, profile.id);
    return true;
  } catch {
    return false;
  }
}

export function setActiveDogId(id: string): void {
  try {
    window.localStorage.setItem(ACTIVE_DOG_KEY, id);
  } catch {
    // ignore
  }
}

export function deleteDogFromKennel(id: string): DogProfile[] {
  try {
    const next = loadKennel().filter((d) => d.id !== id);
    window.localStorage.setItem(DOGS_KEY, JSON.stringify(next));
    if (next.length) {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(next[0]));
      window.localStorage.setItem(ACTIVE_DOG_KEY, next[0].id);
    } else {
      window.localStorage.removeItem(PROFILE_KEY);
      window.localStorage.removeItem(ACTIVE_DOG_KEY);
    }
    return next;
  } catch {
    return [];
  }
}

export function loadSavedWall(): WallStory[] {
  try {
    const raw = window.localStorage.getItem(WALL_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .map((item, idx): WallStory | null => {
        if (!item || typeof item !== "object") return null;
        const s = item as Record<string, unknown>;
        if (typeof s.name !== "string" || !s.name.trim()) return null;
        const norm = normalizeStoredProfile({ name: s.name, appearance: s.appearance, presence: s.presence });
        if (!norm) return null;
        return {
          id: typeof s.id === "string" && s.id ? s.id : `wall-${idx}`,
          name: norm.name,
          note: typeof s.note === "string" ? s.note.slice(0, 220) : "",
          presence: norm.presence,
          appearance: norm.appearance,
          tag: typeof s.tag === "string" ? s.tag.slice(0, 48) : undefined,
        };
      })
      .filter((x): x is WallStory => x !== null);
  } catch {
    return [];
  }
}

export function saveWallToStorage(wall: WallStory[]): boolean {
  try {
    window.localStorage.setItem(WALL_KEY, JSON.stringify(wall));
    return true;
  } catch {
    return false;
  }
}

export function clearAllDogStorage(): void {
  try {
    window.localStorage.removeItem(PROFILE_KEY);
    window.localStorage.removeItem(DOGS_KEY);
    window.localStorage.removeItem(ACTIVE_DOG_KEY);
    window.localStorage.removeItem(WALL_KEY);
  } catch {
    // ignore
  }
}
