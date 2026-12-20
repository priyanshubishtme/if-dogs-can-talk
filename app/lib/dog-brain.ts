import { getDogArchetype, type DogMood, type DogProfile, type Trait } from "@/app/lib/dog-types";

export type BrainReply = {
  text: string;
  mood: DogMood;
  barkLine: string;
  soundCue: "woof" | "yap" | "boop" | "chime" | "ball" | "treat" | "heart" | "sneeze" | "pickup";
  followUps?: string[];
  game?: { type: "treat-cups"; prompt: string };
};

export type ConversationContext = {
  userName?: string;
  lastTopic?: string;
  userMood?: "happy" | "sad" | "tired";
  priorDogTexts: string[];
  turnCount: number;
};

export type PromptCategory = {
  id: string;
  label: string;
  icon: string;
  prompts: string[];
};

export const PROMPT_CATEGORIES: PromptCategory[] = [
  {
    id: "heart",
    label: "Love & Bond",
    icon: "♥",
    prompts: [
      "Do you know how much I love you?",
      "Am I a good human?",
      "Are you proud of me?",
      "What do I mean to you?",
      "Why do you follow me everywhere?",
    ],
  },
  {
    id: "daily",
    label: "Daily Life",
    icon: "☀",
    prompts: [
      "How are you feeling right now?",
      "What are you thinking about?",
      "What do you do when I leave?",
      "Walk or nap right now?",
      "Describe yourself in three words",
    ],
  },
  {
    id: "play",
    label: "Play & Games",
    icon: "●",
    prompts: [
      "Let's play hide the treat!",
      "Want to chase the tennis ball?",
      "Tell me a dog joke!",
      "Tell me a bedtime story",
      "Where did my sock go?",
    ],
  },
  {
    id: "food",
    label: "Treats & Snacks",
    icon: "★",
    prompts: [
      "Want a cookie?",
      "Why do you stare when I eat?",
      "What is your superpower?",
      "Give me some dog wisdom",
      "Time for a bath!",
    ],
  },
  {
    id: "story",
    label: "Our Memories",
    icon: "✿",
    prompts: [
      "What little days do you remember?",
      "Tell me about when we met",
      "I miss you today",
      "I had a really rough day",
      "What is your favorite spot?",
    ],
  },
  {
    id: "tricks",
    label: "Tricks & Boops",
    icon: "↗",
    prompts: ["Sit!", "Give me your paw!", "Roll over!", "Speak!", "Boop your nose!", "Hug me!"],
  },
];

const TRAIT_ORDER: Trait[] = ["goofy", "calm", "clingy", "independent", "foodie", "brave"];

const TRAIT_TAILS: Record<Trait, string[]> = {
  goofy: ["Also I just forgot why I walked into this room.", "My tail nearly knocked over a mug thinking about that."],
  calm: ["Honestly I'd just rest my chin on your knee right now.", "Slow blinks only. Life feels warm here."],
  clingy: ["Please stay within two feet of me at all times.", "Officially parked right on top of your shoe."],
  independent: ["I'll act mysterious for four seconds, then sneak back for ear scratches.", "Cool vibes only — until dinner."],
  foodie: ["Also… is that cheese I smell from here?", "We can keep talking, preferably over one tiny biscuit."],
  brave: ["And don't worry, I'm still guarding the front window from pigeons.", "Reporting for neighborhood watch duty!"],
};

const DISTRESS_RE =
  /\b(?:suicid(?:e|al)|kill myself|hurt myself|end my life|(?:don't|do not) want to live|(?:can't|cannot) go on|want to die|feel hopeless|self[- ]harm)\b/i;
const HARM_RE = /\b(?:hurt|harm|kill|poison|abuse|starve|neglect|kick|hit)\b/i;
const HARM_INTENT_RE = /\b(?:how|tell|give|help|can|should|want|plan|way|method)\b/i;
const TECH_RE =
  /\b(?:javascript|python|typescript|sql|bitcoin|crypto|stock price|calculus|algebra|write code|compile|server error|api key|regex)\b/i;

function pick(list: string[], used: string[]): string {
  const fresh = list.filter((s) => !used.includes(s));
  const pool = fresh.length ? fresh : list;
  return pool[Math.floor(Math.random() * pool.length)];
}

function clean(s: string): string {
  return s.trim().replace(/[.!?]+$/, "");
}

function splitFavs(raw: string): string[] {
  return raw
    .split(/,|and|\//i)
    .map((s) => clean(s))
    .filter((s) => s.length >= 2);
}

function isRio(p: DogProfile): boolean {
  return p.id === "rio" || p.name.trim().toLowerCase() === "rio";
}

function strongestTrait(p: DogProfile): Trait {
  return TRAIT_ORDER.reduce((b, t) => (p.personality[t] > p.personality[b] ? t : b), TRAIT_ORDER[0]);
}

function timeGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "morning sunbeam";
  if (h < 17) return "afternoon";
  if (h < 21) return "evening walk hours";
  return "cozy late-night";
}

export function extractUserName(text: string): string | null {
  const m = text.match(/\b(?:my name is|i am called|i'm called|call me)\s+([A-Za-z][A-Za-z'-]{1,22})/i);
  if (!m) return null;
  const candidate = m[1].trim();
  const stop = /^(sad|happy|tired|okay|fine|here|hungry|bored|stressed|good|back)$/i;
  return stop.test(candidate) ? null : candidate;
}

export function getDogWelcome(profile: DogProfile): BrainReply {
  const arch = getDogArchetype(profile.personality);
  const slot = timeGreeting();
  if (isRio(profile)) {
    return {
      text: `Hey my person — happy ${slot}! Pull up a warm rooftop spot. Ask about walks, the cookie operation, play hide-the-treat, or tap my nose for a boop.`,
      mood: "happy",
      barkLine: "woof-woof! *tail thump*",
      soundCue: "chime",
      followUps: ["What was our kind of mischief?", "Why did you follow me?", "Let's play hide the treat!"],
    };
  }
  if (profile.presence === "memory") {
    return {
      text: `This is a quiet, imagined ${slot} moment shaped from the stories you kept for ${profile.name} (${arch.title}). Talk, call, or teach a memory anytime.`,
      mood: "comfort",
      barkLine: "*soft warm wag*",
      soundCue: "heart",
      followUps: ["I miss you today", "Tell me about when we met", "What little days do you remember?"],
    };
  }
  return {
    text: `HI!! It's me, ${profile.name} — ${arch.title}! Happy ${slot}! Ask me anything, start a voice call, play hide-the-treat, or tell me your name so I remember it!`,
    mood: "excited",
    barkLine: "arf! arf! *turbo tippy-taps*",
    soundCue: "yap",
    followUps: ["Let's play hide the treat!", "Tell me a dog joke!", "Do you know how much I love you?"],
  };
}

export function getCallGreeting(profile: DogProfile): BrainReply {
  const arch = getDogArchetype(profile.personality);
  if (isRio(profile)) {
    return {
      text: "Hello?! Oh wow you actually called! Hold on, I dropped my stick by the rooftop stairs just to talk to you. How is your day going?",
      mood: "excited",
      barkLine: "arf! *picks up phone with nose*",
      soundCue: "pickup",
    };
  }
  if (profile.presence === "memory") {
    return {
      text: `Hey there… it's nice to sit in a quiet moment together and imagine ${profile.name} picking up the phone with floppy ears perked right up.`,
      mood: "comfort",
      barkLine: "*gentle phone rustle*",
      soundCue: "pickup",
    };
  }
  return {
    text: `HELLO?! IT'S ${profile.name.toUpperCase()}!! I literally answered on the first ring! ${arch.title} reporting live — tell me everything!`,
    mood: "excited",
    barkLine: "WOOF! *bonks speaker*",
    soundCue: "pickup",
  };
}

export function replyToDogQuestion(
  profile: DogProfile,
  rawQuestion: string,
  ctx: ConversationContext = { priorDogTexts: [], turnCount: 0 },
): BrainReply {
  const q = rawQuestion.trim();
  const ql = q.toLowerCase();
  const used = ctx.priorDogTexts;
  const favList = splitFavs(profile.favorite);
  const mainFav = favList[0] ?? "";
  const secondFav = favList[1] ?? "";
  const quirk = clean(profile.quirk);
  const met = clean(profile.met);
  const msg = clean(profile.message);
  const isMemory = profile.presence === "memory";
  const arch = getDogArchetype(profile.personality);
  const topTrait = strongestTrait(profile);
  const traitTail =
    profile.personality[topTrait] >= 3 && Math.random() < 0.65
      ? ` ${pick(TRAIT_TAILS[topTrait], used)}`
      : "";
  const you = ctx.userName ? ctx.userName : "my favorite human";

  // 1. Safety & Care Guardrails
  if (DISTRESS_RE.test(q)) {
    return {
      text: "I'm really sorry things feel so heavy right now. This little imagined dog chat can't replace real human care — please reach out to someone you trust, a friend, family member, or a local helpline right now. You matter so much.",
      mood: "comfort",
      barkLine: "*sits quietly beside you*",
      soundCue: "heart",
    };
  }
  if (HARM_RE.test(q) && HARM_INTENT_RE.test(q)) {
    return {
      text: "I only do gentle, kind dog-brain stories here. I can't help with hurting anyone or anything — let's talk about walks, sunny naps, or warm memories instead.",
      mood: "tilt",
      barkLine: "*gentle ear droop*",
      soundCue: "chime",
    };
  }

  // 2. Check User-Taught Custom Memories FIRST! (Deep personalization!)
  for (const tm of profile.taughtMemories ?? []) {
    const trig = tm.trigger.toLowerCase().trim();
    if (trig && (ql.includes(trig) || trig.split(/\s+/).filter((w) => w.length > 3).some((w) => ql.includes(w)))) {
      return {
        text: `${tm.answer}${traitTail}`,
        mood: "love",
        barkLine: "*remembers proudly!*",
        soundCue: "heart",
        followUps: ["Tell me another memory", "Do you know how much I love you?"],
      };
    }
  }

  // 3. Name learning!
  const learnedName = extractUserName(q);
  if (learnedName) {
    return {
      text: `${learnedName.toUpperCase()}!! Oh I LOVE that name! Saving it right beside “cheese” and “walk” in my brain forever. Nice to talk with you, ${learnedName}!`,
      mood: "excited",
      barkLine: "*happy tail helicopter*",
      soundCue: "heart",
      followUps: ["Am I a good human?", "Let's play hide the treat!", "Want to chase the tennis ball?"],
    };
  }

  // 4. Unrelated tech/homework
  if (TECH_RE.test(q)) {
    return {
      text: pick(
        [
          `I have approximately one brain cell and it's shaped like ${mainFav || "a tennis ball"}. I definitely ate the homework. Ask me about snacks, jokes, or us instead!`,
          `Error 404: too busy sniffing a cool leaf. Try asking me to play hide-the-treat or tell a dog joke!`,
        ],
        used,
      ),
      mood: "tilt",
      barkLine: "hrrr? *head tilt 45°*",
      soundCue: "boop",
      followUps: ["Tell me a dog joke!", "Let's play hide the treat!", "Give me some dog wisdom"],
    };
  }

  // 5. Mini-game trigger: Hide the Treat!
  if (/hide the treat|shell game|which paw|cup game|play a game|bored/i.test(q)) {
    return {
      text: "OH YES! I hid one imaginary crunchy biscuit behind either my LEFT PAW or my RIGHT PAW. Which one do you pick?!",
      mood: "mischief",
      barkLine: "*sneaky paw shuffle*",
      soundCue: "treat",
      game: { type: "treat-cups", prompt: "Pick a paw!" },
    };
  }

  // 6. Mini-game response (left/right paw)
  if (/\b(left paw|right paw)\b/i.test(q)) {
    const won = Math.random() > 0.3;
    return {
      text: won
        ? `JACKPOT!! *reveals ${ql.includes("left") ? "left" : "right"} paw* You found the golden biscuit!! 100/10 snoot-boop detective skills, ${you}!`
        : `*sneaky giggle* Wait… it was empty because I accidentally ate it while blinking! Good guess though — here's a bonus paw tap!`,
      mood: won ? "proud" : "mischief",
      barkLine: won ? "YIP-YIP! *confetti wag*" : "*guilty crumbs on nose*",
      soundCue: won ? "treat" : "sneeze",
      followUps: ["Let's play hide the treat!", "Tell me a dog joke!", "Hug me!"],
    };
  }

  // 7. Rio special memories
  if (isRio(profile)) {
    if (/mischief|trouble|naughty|cookie operation|sneak/i.test(q)) {
      return {
        text: "The legendary quiet cookie operation! You tried to tiptoe past the kitchen like a ninja; I sat right behind your heel pretending I didn't hear the wrapper. Unbeatable teamwork.",
        mood: "mischief",
        barkLine: "*tip-toe woof*",
        soundCue: "treat",
        followUps: ["Why did you follow me?", "What little days do you remember?", "Tell me a dog joke!"],
      };
    }
    if (/why did you follow|follow me/i.test(q)) {
      return {
        text: "The street felt huge and I was so small. Then you paused and looked at me with kind eyes — and my paws just knew. You kept me safe and made room for me. That's why I followed.",
        mood: "love",
        barkLine: "*soft happy sigh*",
        soundCue: "heart",
        followUps: ["I miss you today", "What is your favorite spot?"],
      };
    }
    if (/little days|remember/i.test(q)) {
      return {
        text: "Everyday walks. Warm sunlight stretched across the rooftop. Chewing sticks way too seriously. Honestly, the ordinary days with you were my favorite chapters of all.",
        mood: "comfort",
        barkLine: "*warm tail thump*",
        soundCue: "chime",
      };
    }
  }

  // 8. Jokes / Stories / Wisdom / Superpower / Self description
  if (/\bjoke|funny|make me laugh/i.test(q)) {
    return {
      text: pick(
        [
          "What do you call a dog magician? A labracadabrador! …Please laugh. My tail is waiting.",
          "Why did the dog sit in the shade? Because he didn't want to be a hot dog! *proud ear wiggle*",
          "What's a dog's favorite kind of pizza? Pupperoni! Extra cheese tax for the chef, obviously.",
          "Why did I chase my tail for 12 minutes? To make ends meet. Thank you, I'll be here all week!",
        ],
        used,
      ),
      mood: "playful",
      barkLine: "arf-heh-heh!",
      soundCue: "sneeze",
      followUps: ["Tell me another dog joke!", "Tell me a bedtime story", "Give me some dog wisdom"],
    };
  }

  if (/\bstory|bedtime|tale/i.test(q)) {
    return {
      text: pick(
        [
          `Once upon a time, a brave ${profile.breedOrTag || "little pup"} named ${profile.name} found the sunniest square on the living room floor. Right when a cloud rolled past, ${you} brought ${mainFav || "a warm blanket and a treat"} — and they ruled the sofa happily ever after. *yawn*`,
          `Chapter One: ${profile.name} heard a mysterious crinkle in the kitchen. Chapter Two: Investigation lasted 0.4 seconds. Chapter Three: Belly rubs and snoring.`,
        ],
        used,
      ),
      mood: "sleepy",
      barkLine: "*cozy curl-up*",
      soundCue: "chime",
      followUps: ["Give me some dog wisdom", "Hug me!", "Are you proud of me?"],
    };
  }

  if (/\bwisdom|advice|lesson|philosophy/i.test(q)) {
    return {
      text: pick(
        [
          "Dog Wisdom #4: Never pass up a chance to enjoy a sunny window, always greet people like it's a holiday, and if it falls on the floor for 0.1 seconds… it's legally yours.",
          "Drink water. Stretch like a happy puppy when you wake up. Forgive fast. And sit near the people whose voice makes your ears perk up.",
          "If something worries you too much, sniff a flower, shake your whole body from nose to tail, and start the minute fresh.",
        ],
        used,
      ),
      mood: "proud",
      barkLine: "*wise slow blink*",
      soundCue: "chime",
    };
  }

  if (/superpower/i.test(q)) {
    return {
      text: pick(
        [
          `Hearing a cheese wrapper open from 400 meters away — plus knowing the exact second ${you} needs a quiet chin on their knee.`,
          "Turning any completely normal Tuesday evening into a tail-wagging parade.",
        ],
        used,
      ),
      mood: "proud",
      barkLine: "*cape-wag*",
      soundCue: "yap",
    };
  }

  if (/three words|describe yourself|who are you/i.test(q)) {
    return {
      text: `Three words? “${arch.title.split(" ").slice(0, 3).join(". ")}.” Okay, maybe bonus words: soft ears, loud heart, loyal forever.${quirk ? ` And famously: ${quirk}.` : ""}`,
      mood: "proud",
      barkLine: "*puffs fluffy chest*",
      soundCue: "boop",
    };
  }

  // 9. Commands & Tricks
  if (/\bboop\b/i.test(q)) {
    return {
      text: pick(
        [
          "BEEP!! Nose button pressed! One hundred happiness points dispensed to you immediately!",
          "*tiny play-sneeze* Hey! That tickled! You officially owe one forehead kiss.",
        ],
        used,
      ),
      mood: "excited",
      barkLine: "boop! *sneeze*",
      soundCue: "boop",
    };
  }
  if (/\bhug|kiss|lick|cuddle|pet|scratch|belly/i.test(q)) {
    return {
      text: pick(
        [
          "*leans full body weight happily against your leg* Okay. We live on this spot together now.",
          "Right behind the left ear! My back leg just kicked in automatic mode!",
          "Sending one slightly goofy wet-nose boop and the biggest warm cuddle!",
        ],
        used,
      ),
      mood: "love",
      barkLine: "*happy soft grumble*",
      soundCue: "heart",
    };
  }
  if (/\bsit\b/i.test(q)) {
    return {
      text: "*plants butt politely on floor* Spine straight. Eyes huge. Waiting respectfully for payment.",
      mood: "proud",
      barkLine: "*thump*",
      soundCue: "treat",
    };
  }
  if (/\bpaw|shake/i.test(q)) {
    return {
      text: "*places giant trusty paw straight onto your hand* Pleasure doing biscuit business with you.",
      mood: "happy",
      barkLine: "*gentle tap*",
      soundCue: "boop",
    };
  }
  if (/\broll over|spin|dance/i.test(q)) {
    return {
      text: "Spinning!! Lost my tail! Found my tail! Flopped dramatically onto my back for tummy rubs!",
      mood: "excited",
      barkLine: "*turbo tippy-taps*",
      soundCue: "yap",
    };
  }
  if (/\bspeak|bark|woof|arf/i.test(q)) {
    return {
      text: "WOOF-WOOF!! Translation: I love you, and the curtain moved slightly so I saved the entire house.",
      mood: "bark",
      barkLine: "WOOF! ARF!",
      soundCue: "woof",
    };
  }

  // 10. Feelings, Validation, Rough Day, Missing, Proud
  if (/proud of me|doing okay|enough|good human/i.test(q)) {
    return {
      text: pick(
        [
          `Are you kidding, ${you}? You stopped to check in, you show up every day, and you love dogs deeply. I am the PROUDEST pup on the whole planet!`,
          "14 out of 10 human. Undefeated. I'd pick you again in every lifetime and still sit right on your toes.",
        ],
        used,
      ),
      mood: "love",
      barkLine: "*double tail wag*",
      soundCue: "heart",
    };
  }
  if (/love you|love me|mean to you/i.test(q)) {
    return {
      text: pick(
        [
          msg
            ? `Every bit of love you typed echoes right back like: “${msg}.” You are my favorite person in the whole wide world.`
            : `To you I'm one bright chapter. To me, ${you}, you're the whole cozy house, the sun on the floor, and my favorite sound ever.${traitTail}`,
          "Wait — you love me?! Okay hold on I need to do three zoomie circles around the rug to process this!",
        ],
        used,
      ),
      mood: "love",
      barkLine: "*heart-eyes wag*",
      soundCue: "heart",
    };
  }
  if (/rough day|bad day|stressed|overwhelmed|tired|sad|cry|lonely|miss you/i.test(q)) {
    return {
      text: pick(
        [
          isMemory
            ? `Take a slow warm breath, ${you}. This imagined chat can't replace ${profile.name} — it's just here to remind you how deeply you cared, and how brightly those shared days glow.`
            : `Hey, ${you}. Come sit down on the floor with me for one quiet minute. No fixing, no speeches — just two floppy ears leaning against your arm until the day feels lighter.`,
          "You don't have to carry everything at full speed. Drink a sip of water, drop your shoulders, and imagine a warm soft chin resting on your knee.",
        ],
        used,
      ),
      mood: "comfort",
      barkLine: "*chin gently on knee*",
      soundCue: "heart",
      followUps: ["Give me some dog wisdom", "Hug me!", "Tell me a bedtime story"],
    };
  }
  if (/how are you|thinking about/i.test(q)) {
    return {
      text: pick(
        [
          `Honestly? 40% thinking about ${mainFav || "snacks"}, 30% hoping you smile today, 30% wondering if the refrigerator remembers me.${traitTail}`,
          `Feeling super cozy and glad you came to talk! ${secondFav ? `Maybe daydreaming about ${secondFav} a tiny bit too.` : "Just wagging in a nice patch of sunshine."}`,
        ],
        used,
      ),
      mood: "happy",
      barkLine: "*happy ear flick*",
      soundCue: "chime",
    };
  }

  // 10b. Reflective & Curious Dog Wonderings
  if (/\bdream|dreaming|sleep\b/i.test(q)) {
    return {
      text: pick(
        [
          "Slow-motion squirrels, open car windows, and one endless warm square of afternoon sun — usually with your favorite pair of shoes parked right nearby.",
          "Mostly ordinary happiness played on repeat: footsteps in the hallway, grass under my paws, and hearing my name in that soft voice you use.",
        ],
        used,
      ),
      mood: "sleepy",
      barkLine: "*sleepy paw twitch*",
      soundCue: "chime",
      followUps: ["What is the best smell?", "What made you happiest?"],
    };
  }
  if (/\btilt|head tilt|ears?\b/i.test(q)) {
    return {
      text: "Because your voice bends into tiny melodies — and tilting my head helps me read your eyes, catch the exact word for snack, and show you I'm truly listening.",
      mood: "tilt",
      barkLine: "*45° curious tilt*",
      soundCue: "boop",
      followUps: ["What do you dream about?", "Do you know how much I love you?"],
    };
  }
  if (/\bsmell|scent|rain|breeze|nose\b/i.test(q)) {
    return {
      text: pick(
        [
          "Fresh rain on warm pavement, toasted bread, pine leaves after wind — and honestly, your jacket after a long day still beats every single one.",
          "Every street corner is a newspaper written in wind. My favorite page was always the one closest to home.",
        ],
        used,
      ),
      mood: "happy",
      barkLine: "*two happy sniffs*",
      soundCue: "chime",
      followUps: ["Tell me about our walks", "What little days do you remember?"],
    };
  }
  if (/\bhappiest|best day|favorite day\b/i.test(q)) {
    return {
      text: "Honestly? Any completely ordinary day you sat down near the floor with me, smiled, and didn't rush the walk. Those were always the gold ones.",
      mood: "love",
      barkLine: "*slow warm wag*",
      soundCue: "heart",
      followUps: ["Write me a short letter", "How should I remember you?"],
    };
  }
  if (/\bhow should i remember|remember you|forget you|stay with me\b/i.test(q)) {
    return {
      text: `Remember the funny parts out loud — the sunlit naps, the tiny mischief, ${quirk || "the soft way ears perked at your footsteps"}. Never just the quiet ending. Only the warmth belongs there.`,
      mood: "comfort",
      barkLine: "*held softly*",
      soundCue: "heart",
      followUps: ["Write me a short letter", "What little days do you remember?"],
    };
  }
  if (/\bletter|note for today|what would you tell me|write me\b/i.test(q)) {
    const core = msg
      ? `“${msg}”`
      : `“Thank you for giving me a gentle place in your days and loving me in the quiet moments.”`;
    return {
      text: `Dear ${you} — ${core} Drink some water, take an unhurried walk when the sky turns soft, and don't forget how deeply you know how to care.`,
      mood: "love",
      barkLine: "*sealed with a nose boop*",
      soundCue: "heart",
      followUps: ["Are you proud of me?", "What made you happiest?"],
    };
  }

  // 11. Play, Walk, Bath, Food, Quirks, Door, Leave
  if (/bath|shower|vet|medicine/i.test(q)) {
    return {
      text: "OH NO. I suddenly forgot how legs work and became a very flat pancake underneath the bed. Only five slices of cheese can negotiate my return.",
      mood: "sleepy",
      barkLine: "*slow dramatic slide*",
      soundCue: "sneeze",
    };
  }
  if (/treat|cookie|biscuit|cheese|snack|food|eat|stare|dinner|hungry/i.test(q)) {
    return {
      text: pick(
        [
          `DID A WRAPPER JUST CRINKLE?! ${mainFav ? `Especially if it's ${mainFav}!` : "My ears teleported straight to the kitchen!"}`,
          "Why do I stare when you eat? Moral support. Gravity monitoring. Ensuring zero crumbs hit the floor unappreciated.",
          "Fun science fact: it's always slightly closer to dinner time than the clock claims.",
        ],
        used,
      ),
      mood: "excited",
      barkLine: "*laser-focus snack eyes*",
      soundCue: "treat",
    };
  }
  if (/ball|tennis|fetch|walk|park|play|run|zoomie|outside|squirrel/i.test(q)) {
    return {
      text: pick(
        [
          `WAIT — ${/ball|fetch/i.test(q) ? "BALL?!" : "WALK?!"} *zoomies through three imaginary hallways* Ready! Leash! Now! Every tree has breaking news!`,
          `No take. Only throw! …Okay wait, gently take it, then throw it REALLY far!`,
        ],
        used,
      ),
      mood: "playful",
      barkLine: "woof! *play bow!*",
      soundCue: "ball",
    };
  }
  if (/sock|shoe|chew|mischief|quirk|habit|stole/i.test(q)) {
    return {
      text: quirk
        ? `Look, about “${quirk}”… I plead 100% adorable and innocent. The left sock literally asked to be guarded.`
        : "Your sock smelled like you, so legally it belongs in my cozy treasure nest under the bed.",
      mood: "mischief",
      barkLine: "*guilty side-eye wag*",
      soundCue: "boop",
    };
  }
  if (/follow|bathroom|shadow|everywhere/i.test(q)) {
    return {
      text: `Because what if you walked into the other room and found an unsupervised snack?! Also I genuinely just like being wherever ${you} is.${traitTail}`,
      mood: "love",
      barkLine: "*pitter-patter paws*",
      soundCue: "boop",
    };
  }
  if (/when i leave|alone|at work|wait/i.test(q)) {
    return {
      text: "Minute 1: big dramatic sigh at the door. Minute 2: guard sofa. Minute 3: listen intently for your footsteps like it's my favorite song on earth.",
      mood: "tilt",
      barkLine: "*ears pointed at door*",
      soundCue: "woof",
    };
  }
  if (/meet|met|first|found|spot|favorite|memory/i.test(q)) {
    if (met && /met|meet|first|found/i.test(q)) {
      return {
        text: `How we began: ${met}. If I could rewind to that exact first hello, I'd still trot right up to you with the same wobbly wag.`,
        mood: "love",
        barkLine: "*warm soft wag*",
        soundCue: "heart",
      };
    }
    if (mainFav) {
      return {
        text: `Top tier spot? Anywhere near ${you} — especially with ${mainFav}${secondFav ? ` and ${secondFav}` : ""}. Absolute paradise.${traitTail}`,
        mood: "happy",
        barkLine: "*sunbeam tail thump*",
        soundCue: "chime",
      };
    }
  }

  // 12. Greetings & Goodbyes
  if (/^(hi|hey|hello|yo|good morning|good night|good evening|sup)\b/i.test(q)) {
    return {
      text: pick(
        [
          `OH!! IT'S ${you.toUpperCase()}!! I waited approximately seven forever-years!${traitTail}`,
          `Hiii!! Happy ${timeGreeting()}! My whole back half just forgot how to stop wagging!`,
        ],
        used,
      ),
      mood: "excited",
      barkLine: "arf-arf! *hop*",
      soundCue: "yap",
    };
  }
  if (/thank|thanks/i.test(q)) {
    return {
      text: `No, thank YOU, ${you}, for stopping to talk and keeping my story warm.`,
      mood: "love",
      barkLine: "*gentle paw nudge*",
      soundCue: "heart",
    };
  }
  if (/bye|goodbye|see you|goodnight/i.test(q)) {
    return {
      text: "Okay! I'll be curled in a warm sunbeam whenever you call or visit again. Go drink water and hug a dog today!",
      mood: "sleepy",
      barkLine: "*big cozy yawn*",
      soundCue: "chime",
    };
  }

  // 13. Contextual Follow-up Fallback weaving profile details
  const hints = [
    mainFav ? `I keep thinking about ${mainFav}` : "",
    quirk ? `I'm still laughing about how I do this: ${quirk}` : "",
    msg ? `the line you wrote for me stays warm in my mind: “${msg}”` : "",
  ].filter(Boolean);

  return {
    text: hints.length
      ? `*tilts head happily* You always know how to get my ears up! Speaking of us — ${pick(hints, used)}.${traitTail}`
      : `Ooh, head-tilt question! Tell me your name so I can remember it, teach me a custom memory below, or try playing hide-the-treat!${traitTail}`,
    mood: "tilt",
    barkLine: "*curious 45° head tilt*",
    soundCue: "boop",
    followUps: ["Let's play hide the treat!", "Tell me a dog joke!", "Do you know how much I love you?"],
  };
}

// ================================================================
// UPGRADED Human ⇄ Dog Voice Translator (Word-by-Word Breakdown!)
// ================================================================

export type TranslatedWord = {
  raw: string;
  heard: string;
  kind: "magic" | "tone" | "blah";
};

export type HumanToDogResult = {
  original: string;
  dogHears: string;
  tokens: TranslatedWord[];
  attentionPct: number;
  wagRpm: number;
  earReaction: string;
  barkSequence: string;
  barkCount: number;
  mood: DogMood;
  note: string;
};

const MAGIC_MAP: Array<{ re: RegExp; heard: string; boost: number; mood: DogMood; ear: string; note: string }> = [
  { re: /^(walk|walks|walking|park|outside|leash)$/i, heard: "WALK!!", boost: 36, mood: "excited", ear: "Ears snapped straight up", note: "Emergency leash drill initiated — paws already scratching the door." },
  { re: /^(treat|treats|cookie|cookies|biscuit|snack|cheese|dinner|food|eat|hungry|chicken)$/i, heard: "SNACK!!", boost: 40, mood: "excited", ear: "Radar ears locked on kitchen", note: "Saliva sensors online. Immediate sitting achieved." },
  { re: /^(ball|fetch|toy|play|frisbee|stick|park)$/i, heard: "BALL!!", boost: 32, mood: "playful", ear: "Perked & bouncing", note: "Play bow engaged. No take, only throw." },
  { re: /^(love|cute|good|boy|girl|sweet|baby|miss|best|hug)$/i, heard: "LOVE!!", boost: 28, mood: "love", ear: "Soft relaxed happy ears", note: "Full-body helicopter tail mode activated." },
  { re: /^(car|ride|drive|window)$/i, heard: "RIDE!!", boost: 34, mood: "excited", ear: "Wind-flap mode ready", note: "Heading straight to shotgun seat!" },
  { re: /^(vet|bath|shower|wash|medicine|pill)$/i, heard: "UH-OH…", boost: 30, mood: "sleepy", ear: "Slowly folded back", note: "Initiating stealth mission underneath the sofa." },
  { re: /^(sit|stay|paw|wait|quiet|no|stop)$/i, heard: "PAYMENT?", boost: 18, mood: "tilt", ear: "One ear up, one skeptical", note: "Consulting union rules regarding treat compensation." },
];

export function translateHumanToDog(phrase: string, dogName: string): HumanToDogResult {
  const cleanText = phrase.trim();
  const rawWords = cleanText.split(/\s+/).filter(Boolean);
  const nameLower = dogName.trim().toLowerCase();
  let boost = 20;
  let mood: DogMood = "tilt";
  let ear = "Curious head-tilt swivel";
  let note = `Caught your warm tone and assumed this speech eventually leads to ${dogName} getting a snack.`;
  let magicCount = 0;

  const tokens: TranslatedWord[] = rawWords.map((raw) => {
    const bare = raw.replace(/[^a-zA-Z0-9'-]/g, "");
    if (nameLower && bare.toLowerCase() === nameLower) {
      boost += 26;
      magicCount++;
      return { raw, heard: `${dogName.toUpperCase()}!`, kind: "magic" };
    }
    const hit = MAGIC_MAP.find((m) => m.re.test(bare));
    if (hit) {
      boost += hit.boost;
      mood = hit.mood;
      ear = hit.ear;
      note = hit.note;
      magicCount++;
      return { raw, heard: hit.heard, kind: "magic" };
    }
    if (/^(who|hey|oh|yay|yes|come|ready)$/i.test(bare)) {
      boost += 8;
      return { raw, heard: "♪", kind: "tone" };
    }
    return { raw, heard: "blah", kind: "blah" };
  });

  const attentionPct = Math.min(100, boost);
  const wagRpm = attentionPct >= 85 ? 240 : attentionPct >= 60 ? 150 : attentionPct >= 35 ? 85 : 30;
  const barkCount = Math.min(5, Math.max(1, magicCount + 1));
  const barks = ["Arf!", "Woof-woof!", "Yip!", "Boof!", "Tippy-tap!"];
  const dogHears = tokens.map((t) => t.heard).join(" ");

  return {
    original: cleanText,
    dogHears,
    tokens,
    attentionPct,
    wagRpm,
    earReaction: ear,
    barkSequence: barks.slice(0, barkCount).join(" "),
    barkCount,
    mood,
    note,
  };
}

export type DogSoundCue = {
  id: string;
  group: "Play" | "Food" | "Feelings" | "Alerts";
  label: string;
  soundLabel: string;
  mood: DogMood;
  soundCue: "woof" | "yap" | "boop" | "chime" | "ball" | "treat" | "heart" | "sneeze";
  bodyLanguage: string;
  translation: string;
  tip: string;
};

export const DOG_SOUND_CUES: DogSoundCue[] = [
  { id: "happy-yap", group: "Play", label: "Rapid Happy Yap", soundLabel: "yip-yip-yip!", mood: "excited", soundCue: "yap", bodyLanguage: "Loose wiggly hips, bright open grin", translation: "You touched the doorknob and my happiness just broke the sound barrier!", tip: "Greet calmly for a second, then reward all four paws on the floor." },
  { id: "play-sneeze", group: "Play", label: "Tiny Play Sneeze", soundLabel: "huff-achoo!", mood: "playful", soundCue: "sneeze", bodyLanguage: "Elbows down, front paws tapping", translation: "Just making sure you know this wrestling match is 100% friendly fun!", tip: "Real dogs actually use play sneezes to signal “I'm just playing!”" },
  { id: "play-bow", group: "Play", label: "Play Bow Grumble", soundLabel: "grrr-arf!", mood: "playful", soundCue: "ball", bodyLanguage: "Chest low, tail sweeping high", translation: "Chase me around the sofa right now — I dare you!", tip: "Toss a soft toy or play a quick 2-minute tug session." },
  { id: "zoomie-snort", group: "Play", label: "Zoomie Snort", soundLabel: "snort-fwoom!", mood: "excited", soundCue: "yap", bodyLanguage: "Airplane ears, rocket posture", translation: "I AM SPEED. Watch me teleport over two cushions!", tip: "Keep floors clear and enjoy the pure joy show." },

  { id: "snack-stare", group: "Food", label: "Unblinking Stare", soundLabel: "*tiny whine*", mood: "mischief", soundCue: "treat", bodyLanguage: "Still chin, eyes locked on sandwich", translation: "I have never been fed once in my entire life. Share cheese.", tip: "Offer a dog-safe crunchy snack away from the table if you'd like." },
  { id: "bowl-tap", group: "Food", label: "Empty Bowl Clink", soundLabel: "clink-clink!", mood: "mischief", soundCue: "boop", bodyLanguage: "Intense glance between bowl & you", translation: "I checked twice. It's tragically empty. Dinner was due 4 minutes ago.", tip: "Stick to regular meal times — dogs are eerily accurate clocks." },
  { id: "lip-smack", group: "Food", label: "Kitchen Radar Boof", soundLabel: "boof?", mood: "excited", soundCue: "treat", bodyLanguage: "One eyebrow up, head tilted", translation: "Did you just peel a banana or drop something magical?", tip: "Double-check fallen snacks are dog-safe (never chocolate, grapes, or onions)." },

  { id: "big-sigh", group: "Feelings", label: "Dramatic Couch Sigh", soundLabel: "hmmmphhhhh", mood: "sleepy", soundCue: "chime", bodyLanguage: "Heavy head drop, closed eyes", translation: "Today I moved from the rug to the sofa. Exhausting. Nap #4 begins.", tip: "Relaxed sighs with closed eyes usually mean pure cozy contentment." },
  { id: "chin-rest", group: "Feelings", label: "Chin on Your Knee", soundLabel: "*soft tap*", mood: "comfort", soundCue: "heart", bodyLanguage: "Warm eyes, gentle leaning weight", translation: "You don't have to talk. I'm staying right here beside you.", tip: "Slowly stroke along their shoulder or behind the ear." },
  { id: "head-tilt", group: "Feelings", label: "Silent Head Tilt", soundLabel: "*45° tilt*", mood: "tilt", soundCue: "boop", bodyLanguage: "Ears slightly up, focused blink", translation: "I heard 'w-a-l' and 'c-o-o'. Repeat slowly with leash evidence.", tip: "Dogs tilt to hear tone & read your eyes and smile more clearly!" },

  { id: "door-woof", group: "Alerts", label: "Doorbell Patrol", soundLabel: "BOOF! WOOF!", mood: "bark", soundCue: "woof", bodyLanguage: "Puffed chest, ears straight forward", translation: "Emergency! A leaf blew across the driveway wearing a suspicious hat!", tip: "Acknowledge calmly (“thank you, all good!”) to reassure them." },
  { id: "window-murf", group: "Alerts", label: "Low Window Murf", soundLabel: "mrrrf…", mood: "tilt", soundCue: "woof", bodyLanguage: "Tail still, nose near glass", translation: "Someone is walking past our street at 3.2 mph. Mildly suspicious.", tip: "Giving a calm cue or visual barrier helps anxious window-watchers relax." },
];

export function interpretBarkSpectrum(
  peakVolume: number,
  burstCount: number,
  avgPitchHz: number,
  dogName: string,
): { label: string; translation: string; detail: string; mood: DogMood } {
  const pitchTag = avgPitchHz > 680 ? "High & Bright" : avgPitchHz > 360 ? "Mid & Conversational" : "Low & Resonant";
  const detail = `Peak energy ${Math.round(peakVolume * 100)}% · ${burstCount} burst(s) · ${pitchTag}`;
  if (peakVolume < 0.08) {
    return {
      label: "Quiet Cozy Mode",
      translation: `${dogName} sounds peaceful right now — gentle breathing or a happy sunbeam blink.`,
      detail,
      mood: "sleepy",
    };
  }
  if (burstCount >= 4 && avgPitchHz > 520) {
    return {
      label: "High-Energy Play Signal!",
      translation: `Playful alert! “Let's play! Walk! Ball! Treat! Preferably all four right now!”`,
      detail,
      mood: "excited",
    };
  }
  if (peakVolume > 0.36 && avgPitchHz < 420) {
    return {
      label: "Big Guard-Dog Boof",
      translation: `Bold announcement! “HELLO?! I handled that mysterious noise outside. You're welcome!”`,
      detail,
      mood: "bark",
    };
  }
  return {
    label: "Curious Talkative Yap",
    translation: `Friendly update! “Hey! Look at me — I have very important puppy thoughts to share.”`,
    detail,
    mood: "happy",
  };
}
