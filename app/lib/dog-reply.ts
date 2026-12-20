import { copy, rioAnswers } from "@/app/content";

export type Trait = "goofy" | "calm" | "clingy" | "independent";
export type Presence = "here" | "memory";

export type DogConversationProfile = {
  name: string;
  look: string;
  personality: Record<Trait, number>;
  favorite: string;
  quirk: string;
  met: string;
  message: string;
  presence: Presence;
};

const traitKeys: Trait[] = ["goofy", "calm", "clingy", "independent"];
const seriousDistressPattern =
  /\b(?:suicid(?:e|al)|kill myself|hurt myself|end my life|(?:don't|do not) want to live|(?:can't|cannot) go on|(?:can't|cannot) cope|want to die|feel hopeless|not safe|i(?:'m| am) (?:grieving|devastated|overwhelmed|struggling))\b/i;
const harmfulRequestPattern = /\b(?:hurt|harm|kill|poison|abuse|starve|neglect)\b/i;
const harmfulIntentPattern = /\b(?:how|tell|give|help|can|should|want|plan|way|method)\b/i;
const dogConversationPattern =
  /\b(?:dog|puppy|pup|you|your|we|us|our|walk|play|home|treat|cookie|food|sleep|safe|love|miss|memory|memories|remember|favourite|favorite|quirk|bark|tail|paw|day|life|follow|followed|chew|tell|share|together|little|thing|things)\b/i;

export function getModerationReply(message: string): string | null {
  if (seriousDistressPattern.test(message)) return copy.chat.support;
  if (harmfulRequestPattern.test(message) && harmfulIntentPattern.test(message)) {
    return copy.chat.boundary;
  }
  if (!dogConversationPattern.test(message)) return copy.chat.offTopic;
  return null;
}

export function createLocalReply(profile: DogConversationProfile, question: string): string {
  const moderationReply = getModerationReply(question);
  if (moderationReply) return moderationReply;

  const knownRioReply = profile.name === copy.wall.rioName ? rioAnswers[question] : undefined;
  if (knownRioReply) return knownRioReply;

  const fill = (template: string, detail: string) => template.replace("{detail}", detail);
  if (/\b(?:favo[u]?rite|love|like|enjoy|walk|food|treat|cookie)\b/i.test(question) && profile.favorite.trim()) {
    return fill(copy.chat.replyAboutFavorite, profile.favorite.trim());
  }
  if (/\b(?:quirk|funny|mischief|habit|always|chew)\b/i.test(question) && profile.quirk.trim()) {
    const quirk = profile.quirk.trim().replace(/[.!?]+$/, "");
    return fill(copy.chat.replyAboutQuirk, quirk);
  }
  if (/\b(?:meet|follow|first|stray|found|begin|start)\b/i.test(question) && profile.met.trim()) {
    return fill(copy.chat.replyAboutMeeting, profile.met.trim());
  }
  if (profile.message.trim()) {
    return fill(copy.chat.replyFromMessage, profile.message.trim());
  }

  const details = [profile.favorite, profile.quirk, profile.look, profile.met]
    .map((detail) => detail.trim())
    .filter(Boolean);
  const strongestTrait = traitKeys.reduce(
    (strongest, trait) =>
      profile.personality[trait] > profile.personality[strongest] ? trait : strongest,
    traitKeys[0],
  );
  const traitNote = profile.personality[strongestTrait] >= 3 ? copy.chat.traitNotes[strongestTrait] : "";

  if (details.length) {
    return `${fill(copy.chat.replyFromFact, details[0])}${traitNote ? ` ${traitNote}` : ""}`;
  }

  return `${copy.chat.replyNoFacts}${traitNote ? ` ${traitNote}` : ""}`;
}
