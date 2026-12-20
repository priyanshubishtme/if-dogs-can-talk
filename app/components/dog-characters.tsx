"use client";

import type { RefObject } from "react";
import type { DogAppearance, DogMood } from "@/app/lib/dog-types";

export function RunningDogMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 68 38" xmlns="http://www.w3.org/2000/svg">
      <path d="M58 8c-2-2.6-5.6-3-8-1.1l-4.5 3.4-5.2-.7-19.6 1.5c-3 .2-5.8 1.5-8 3.5l-5-2.6c-1.3-.7-2.9-.2-3.5 1.1-.7 1.3-.2 2.9 1.1 3.5l4.9 2.5-4.4 10.2c-.6 1.4 0 3 1.4 3.6 1.4.6 3 0 3.6-1.4l4.2-8.9 7.8-.2 1.7 8.1c.3 1.4 1.6 2.3 3 2s2.3-1.6 2-3l-1.5-7.2 9.6-1.1 6.8 7.1c1 1 2.6 1.1 3.6.1 1-1 1.1-2.6.1-3.6L42.4 20l4-2.5c1.5-1 2.6-2.3 3.4-3.9l3.5-1.3c1.7-.6 2.6-2.5 2-4.2l-.7-1.6Z" />
      <circle cx="53" cy="10" r="2.5" />
      <path d="M55 11.5c2 1.1 3.5 4 1.2 7.2" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="3" />
    </svg>
  );
}

export function TennisBall({ className = "", variant = "yellow" }: { className?: string; variant?: "yellow" | "cream" }) {
  const fill = variant === "yellow" ? "#F3E42D" : "#F8F6EE";
  const seam = variant === "yellow" ? "#9C9219" : "#E4E0D2";
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <circle cx="60" cy="60" r="56" fill={fill} />
      <path d="M17 26C44 43 44 77 17 94" fill="none" stroke={seam} strokeLinecap="round" strokeWidth={variant === "yellow" ? 4.5 : 3.5} />
      <path d="M103 26C76 43 76 77 103 94" fill="none" stroke={seam} strokeLinecap="round" strokeWidth={variant === "yellow" ? 4.5 : 3.5} />
      {variant === "yellow" && <ellipse cx="42" cy="34" fill="#FFF9A6" opacity="0.58" rx="14" ry="8" transform="rotate(-24 42 34)" />}
    </svg>
  );
}

// Upgraded lush, thick-gouache hand-inked Hero Shaggy Sheepdog holding a bright red leash!
export function HeroShaggyDog({ className = "", mood = "idle", onClick }: { className?: string; mood?: DogMood; onClick?: () => void }) {
  return (
    <svg
      aria-label="Hand-drawn shaggy white puppy holding a bright red leash"
      className={`hero-shaggy-svg mood-${mood} ${className}`}
      fill="none"
      onClick={onClick}
      role="img"
      viewBox="0 0 640 580"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g className="shaggy-body">
        {/* Soft warm shadow halo so white fur lifts gently off cream background */}
        <path
          d="M116 580c-10-66 12-146 58-198-28-36-26-96 8-140-26-22-36-58-22-96 14-38 42-68 78-92 18-36 52-58 92-54 38-20 82-8 102 26 28 10 50 32 62 62 32 24 54 62 60 106 16 32 14 70-4 102 44 54 64 146 60 284H116Z"
          fill="#EAE6D8"
          transform="translate(0 6)"
        />
        {/* Lush white gouache coat */}
        <path
          d="M116 580c-10-66 12-146 58-198-28-36-26-96 8-140-26-22-36-58-22-96 14-38 42-68 78-92 18-36 52-58 92-54 38-20 82-8 102 26 28 10 50 32 62 62 32 24 54 62 60 106 16 32 14 70-4 102 44 54 64 146 60 284H116Z"
          fill="#FFFFFF"
        />
        {/* Soft blush/warm ear inner tint */}
        <ellipse cx="188" cy="242" fill="#F6F2EA" rx="44" ry="74" transform="rotate(14 188 242)" />
        <ellipse cx="456" cy="242" fill="#F6F2EA" rx="44" ry="74" transform="rotate(-14 456 242)" />

        {/* Expressive flowing charcoal ink mop-hair strokes */}
        <g stroke="#1D1917" strokeLinecap="round" strokeLinejoin="round">
          {/* Crown tufts */}
          <path d="M294 64c-10-18-24-28-40-34" strokeWidth="7" />
          <path d="M316 56c2-20 12-34 26-44" strokeWidth="7" />
          <path d="M338 64c14-12 30-16 44-10" strokeWidth="6" />

          {/* Sweeping shaggy bangs over eyes */}
          <path d="M292 114c-30 38-44 82-46 130" strokeWidth="7.5" />
          <path d="M312 108c-12 40-10 80-22 122" strokeWidth="6.5" />
          <path d="M334 106c12 40 24 80 34 128" strokeWidth="7.5" />
          <path d="M356 114c28 36 46 78 52 124" strokeWidth="6.5" />

          {/* Flowing organic ear curtains */}
          <path d="M264 134c-40 24-76 62-96 112" strokeWidth="7.5" />
          <path d="M232 162c-38 14-70 36-96 68" strokeWidth="7" />
          <path d="M214 202c-40 12-74 34-102 62" strokeWidth="7" />
          <path d="M218 248c-38 14-72 36-102 66" strokeWidth="6.5" />
          <path d="M204 294c-36 12-68 28-96 52" strokeWidth="6" />
          <path d="M232 332c-42 16-78 40-106 72" strokeWidth="7" />
          <path d="M254 388c-44 22-82 52-112 90" strokeWidth="7" />
          <path d="M242 456c-42 32-74 72-98 122" strokeWidth="7" />

          <path d="M382 134c42 22 76 60 98 112" strokeWidth="7.5" />
          <path d="M416 160c38 12 72 34 98 66" strokeWidth="7" />
          <path d="M432 202c40 10 74 32 104 60" strokeWidth="7" />
          <path d="M428 248c40 12 74 34 104 64" strokeWidth="6.5" />
          <path d="M442 292c38 12 70 28 96 52" strokeWidth="6" />
          <path d="M412 332c42 14 78 38 106 70" strokeWidth="7" />
          <path d="M394 388c44 22 82 52 110 90" strokeWidth="7" />
          <path d="M402 458c44 32 76 72 100 120" strokeWidth="7" />

          {/* Lower soft chest fur wisps */}
          <path d="M286 382c-12 32-18 68-22 108" strokeWidth="5.5" />
          <path d="M358 380c12 32 20 68 24 110" strokeWidth="5.5" />
          <path d="M210 500c-12 24-20 50-24 78" strokeWidth="5.5" />
          <path d="M448 498c14 24 22 50 26 80" strokeWidth="5.5" />
        </g>

        {/* Adorable peeking eyes */}
        <g className="shaggy-eyes">
          <circle cx="288" cy="218" fill="#1D1917" r="9" />
          <circle cx="291" cy="214.5" fill="#FFFFFF" r="3" />
          <circle cx="358" cy="218" fill="#1D1917" r="9" />
          <circle cx="361" cy="214.5" fill="#FFFFFF" r="3" />
        </g>

        {/* Glossy rosy blush hints */}
        <ellipse cx="264" cy="252" fill="#F3B8BF" opacity="0.55" rx="18" ry="10" />
        <ellipse cx="382" cy="252" fill="#F3B8BF" opacity="0.55" rx="18" ry="10" />

        {/* Big adorable boopable nose */}
        <path d="M282 248c0-20 18-28 42-28s42 8 42 28c0 18-18 30-42 30s-42-12-42-30Z" fill="#1A1614" />
        <ellipse cx="310" cy="238" fill="#FFFFFF" opacity="0.28" rx="14" ry="5.5" />

        {/* Cute tongue + smiling mouth */}
        <path className="shaggy-tongue" d="M306 306c0 22 11 32 21 32s21-10 21-32c-7 3-14 4-21 4s-14-1-21-4Z" fill="#EC727C" stroke="#1D1917" strokeWidth="4.5" />
        <path d="M324 277v16M276 294c14 20 34 20 48 0 14 20 34 20 48 0" stroke="#1D1917" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6.5" />

        {/* Bright red leash looping down gracefully out of mouth */}
        <g className="shaggy-leash">
          <path d="M318 298c-38 56-56 138-46 232 4 22 8 38 14 52" stroke="#E02826" strokeLinecap="round" strokeWidth="14" />
          <path d="M328 298c32 42 54 114 36 164-12 32-38 28-44-6-6-46 26-90 8-158" stroke="#E02826" strokeLinecap="round" strokeLinejoin="round" strokeWidth="11.5" />
        </g>
      </g>
    </svg>
  );
}

export function DanglingPawsBanner({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 1000 260" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#1D1917" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6">
        <path d="M236 0c-6 36-22 68-16 98 6 24 38 26 48 4 8-18 6-60 22-102" fill="#FFFFFF" />
        <path d="M229 88c2 14 4 22 4 28M244 92c1 14 2 22 2 26M258 88c0 12-1 18-2 22" strokeWidth="4.5" />

        <path d="M328 0c-4 34-8 72-14 108-2 16 14 26 28 22 16-4 22-24 18-48-4-26-4-54 6-82" fill="#FFFFFF" />
        <path d="M322 104c1 12 2 20 3 24M336 104c2 12 3 19 3 23M350 98c1 10 2 16 2 20" strokeWidth="4.5" />

        <path d="M564 0c-6 30-16 62-12 92 4 22 28 26 40 12 14-16 14-58 22-104" fill="#FFFFFF" />
        <path d="M564 88c1 12 2 18 3 22M578 90c1 12 2 18 2 22M592 85c1 10 1 16 2 19" strokeWidth="4.5" />

        <path d="M686 0c-6 32-18 62-10 92 8 28 40 28 50 4 10-24-4-60 4-96" fill="#FFFFFF" />
        <path d="M688 92c1 12 2 18 3 22M703 94c1 12 2 18 2 22M717 88c1 10 2 16 2 20" strokeWidth="4.5" />
      </g>
      <path
        d="M422 0c-16 60-24 108-52 138-26 28-72 16-64-18 8-34 52-22 44 18-10 50-68 62-96 100"
        stroke="#E02826"
        strokeLinecap="round"
        strokeWidth="12"
      />
      <g transform="translate(242 230) rotate(24)">
        <rect fill="#1D1917" height="16" rx="4" width="12" x="-6" y="0" />
        <circle cx="0" cy="22" fill="none" r="8" stroke="#1D1917" strokeWidth="4" />
      </g>
    </svg>
  );
}

export type ShowcaseSceneId = "morning" | "comfort" | "snack" | "zoomies" | "tilt" | "loyal";

export function ShowcaseDogArt({ scene, className = "" }: { scene: ShowcaseSceneId; className?: string }) {
  // Hand-inked storybook quality across all 6 scenes!
  if (scene === "comfort") {
    return (
      <svg className={className} viewBox="0 0 380 300" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="190" cy="226" fill="#DC9BA5" opacity="0.55" rx="134" ry="26" />
        {/* Warm knitted blanket underneath */}
        <path d="M68 208c16-14 58-22 122-22s112 10 124 26c-12 22-66 32-124 32-64 0-112-12-122-36Z" fill="#FFF8EE" stroke="#1D1917" strokeWidth="4.5" />
        {/* Curled dachshund */}
        <path d="M90 176c-6-62 46-108 114-108 74 0 116 48 108 100-6 40-36 60-72 60-24 0-38-12-46-26-8-14 14-36 32-28 18 8 24-2 20-20-6-26-36-40-68-38-36 2-54 24-52 54 2 22 18 32 34 32 10 0 14 10 8 18-6 12-26 16-44 8-22-10-34-28-34-52Z" fill="#7A523F" stroke="#1D1917" strokeWidth="5" />
        <path d="M132 86c48-18 112-10 144 28" fill="none" stroke="#9B6E57" strokeLinecap="round" strokeWidth="12" opacity="0.45" />
        <ellipse cx="162" cy="186" fill="#684333" rx="46" ry="30" transform="rotate(-10 162 186)" stroke="#1D1917" strokeWidth="4.5" />
        <path d="M128 164c-20 8-28 28-18 46 8 16 28 14 32-4l6-28-20-14Z" fill="#2A1F1B" stroke="#1D1917" strokeWidth="4" />
        <path d="M180 156c20 4 28 20 24 36-4 14-20 14-26-2l-6-22 8-12Z" fill="#2A1F1B" stroke="#1D1917" strokeWidth="4" />
        <path d="M190 194c10-2 18 4 22 12" stroke="#F08EA4" strokeLinecap="round" strokeWidth="8" />
        <circle cx="204" cy="208" fill="#F3E42D" r="6" stroke="#1D1917" strokeWidth="2.5" />
        <path d="M148 186c4 6 10 6 14 0M172 182c4 6 10 6 14 0" fill="none" stroke="#1D1917" strokeLinecap="round" strokeWidth="3.5" />
        <ellipse cx="164" cy="201" fill="#1D1917" rx="8" ry="5.5" />
        <text className="float-z" fill="#E02826" fontFamily="sans-serif" fontSize="28" fontWeight="900" x="256" y="76">z</text>
        <text className="float-z delay-1" fill="#E02826" fontFamily="sans-serif" fontSize="20" fontWeight="900" x="280" y="54">z</text>
        <text className="float-z delay-2" fill="#E02826" fontFamily="sans-serif" fontSize="14" fontWeight="900" x="298" y="36">z</text>
      </svg>
    );
  }
  if (scene === "morning") {
    return (
      <svg className={className} viewBox="0 0 380 300" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="190" cy="232" fill="#DC9BA5" opacity="0.55" rx="134" ry="22" />
        {/* Sparkles & wagging tail */}
        <path className="dog-tail-fast" d="M108 202c-28-6-48-24-54-52-4-12 6-18 14-8 12 14 24 32 46 38" fill="#9DA6A9" stroke="#1D1917" strokeWidth="5" strokeLinejoin="round" />
        {/* Cozy body */}
        <path d="M104 202c0-40 36-62 84-62s76 20 84 52l10 34H96l8-24Z" fill="#A6AFB2" stroke="#1D1917" strokeWidth="5" strokeLinejoin="round" />
        {/* White belly chest patch */}
        <path d="M158 144c18 20 46 20 64 0 10 26 6 58-32 68-38-10-42-42-32-68Z" fill="#FAF7F0" />
        {/* Front happy paws */}
        <path d="M148 216c0-10 8-16 18-16h92c12 0 18 8 14 22H144c-4-4-2-6 4-6Z" fill="#B2BABD" stroke="#1D1917" strokeWidth="5" />
        {/* Big expressive head */}
        <ellipse cx="196" cy="116" fill="#B0B9BC" rx="52" ry="44" stroke="#1D1917" strokeWidth="5" />
        {/* Floppy ears */}
        <path d="M150 94c-28 6-46 32-38 62 6 18 24 18 32 0l10-44" fill="#828B8F" stroke="#1D1917" strokeWidth="5" strokeLinejoin="round" />
        <path d="M242 94c28 6 46 32 38 62-6 18-24 18-32 0l-10-44" fill="#828B8F" stroke="#1D1917" strokeWidth="5" strokeLinejoin="round" />
        {/* Red collar & gold heart tag */}
        <path d="M156 156c24 16 56 16 80 0" stroke="#E02826" strokeLinecap="round" strokeWidth="12" />
        <circle cx="196" cy="168" fill="#F3E42D" r="8" stroke="#1D1917" strokeWidth="3" />
        {/* Joyful eyes, cheeks & smile */}
        <circle cx="178" cy="112" fill="#1D1917" r="6" />
        <circle cx="176" cy="109.5" fill="#FFF" r="2" />
        <circle cx="216" cy="112" fill="#1D1917" r="6" />
        <circle cx="214" cy="109.5" fill="#FFF" r="2" />
        <ellipse cx="162" cy="126" fill="#EFABB6" opacity="0.55" rx="10" ry="6" />
        <ellipse cx="230" cy="126" fill="#EFABB6" opacity="0.55" rx="10" ry="6" />
        <ellipse cx="197" cy="127" fill="#1D1917" rx="12" ry="8" />
        <path d="M190 138c4 12 12 12 16 0" fill="#EC727C" stroke="#1D1917" strokeWidth="3" />
        <path d="M180 136c6 8 12 8 17 0 5 8 11 8 17 0" fill="none" stroke="#1D1917" strokeLinecap="round" strokeWidth="3.5" />
        {/* Cute plushie bear beside paws */}
        <circle cx="272" cy="210" fill="#3B2E29" r="20" stroke="#1D1917" strokeWidth="4" />
        <circle cx="290" cy="198" fill="#3B2E29" r="13" stroke="#1D1917" strokeWidth="4" />
        <path d="M294 214c12-2 20 6 12 14" stroke="#E02826" strokeLinecap="round" strokeWidth="5" fill="none" />
        <path className="float-heart" d="M262 66c0-11 14-14 19-4 5-10 19-7 19 4 0 14-19 24-19 24s-19-10-19-24Z" fill="#E02826" />
      </svg>
    );
  }
  if (scene === "snack") {
    return (
      <svg className={className} viewBox="0 0 380 300" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="190" cy="238" fill="#DC9BA5" opacity="0.55" rx="124" ry="20" />
        <path d="M120 228c0-60 28-96 70-96s70 36 70 96H120Z" fill="#F0C36E" stroke="#1D1917" strokeWidth="5" strokeLinejoin="round" />
        <path d="M164 156c16 18 36 18 52 0l-6 72h-40l-6-72Z" fill="#FFFDF6" />
        <ellipse cx="190" cy="116" fill="#F5D28B" rx="60" ry="50" stroke="#1D1917" strokeWidth="5" />
        <path d="M136 90c-26 12-36 38-24 64 12 14 28 8 32-12" fill="#C9923F" stroke="#1D1917" strokeWidth="5" />
        <path d="M244 90c26 12 36 38 24 64-12 14-28 8-32-12" fill="#C9923F" stroke="#1D1917" strokeWidth="5" />
        {/* Guilty side-eye */}
        <circle cx="170" cy="110" fill="#FFF" r="11" stroke="#1D1917" strokeWidth="4" />
        <circle cx="175" cy="110" fill="#1D1917" r="5" />
        <circle cx="212" cy="110" fill="#FFF" r="11" stroke="#1D1917" strokeWidth="4" />
        <circle cx="217" cy="110" fill="#1D1917" r="5" />
        <ellipse cx="190" cy="132" fill="#1D1917" rx="12" ry="8" />
        {/* Big cookie stolen in mouth */}
        <g transform="translate(206 146) rotate(12)">
          <circle cx="0" cy="0" fill="#CD8A4B" r="26" stroke="#1D1917" strokeWidth="4.5" />
          <circle cx="-9" cy="-6" fill="#4A2D18" r="3.5" />
          <circle cx="8" cy="5" fill="#4A2D18" r="4" />
          <circle cx="-2" cy="12" fill="#4A2D18" r="3" />
          <circle cx="10" cy="-9" fill="#4A2D18" r="3" />
        </g>
        <path d="M138 166c30 16 74 16 104 0" stroke="#E02826" strokeLinecap="round" strokeWidth="14" />
        <text fill="#E02826" fontFamily="sans-serif" fontSize="26" fontWeight="900" x="266" y="72">★</text>
      </svg>
    );
  }
  if (scene === "zoomies") {
    return (
      <svg className={className} viewBox="0 0 380 300" xmlns="http://www.w3.org/2000/svg">
        <path d="M26 126h58M14 156h82M42 186h52" stroke="#E02826" strokeLinecap="round" strokeWidth="6" opacity="0.7" />
        <g className="zoomie-bob">
          <path d="M114 150c-28-10-44-28-40-46 4-10 14-8 18 4 8 14 20 26 36 28" fill="#E4B27D" stroke="#1D1917" strokeWidth="5" />
          <ellipse cx="188" cy="156" fill="#E4B27D" rx="74" ry="38" stroke="#1D1917" strokeWidth="5" transform="rotate(-12 188 156)" />
          <path d="M132 178l-30 34M156 184l-14 42M228 164l36 26M248 144l44 8" stroke="#1D1917" strokeLinecap="round" strokeWidth="16" />
          <path d="M132 178l-30 34M156 184l-14 42M228 164l36 26M248 144l44 8" stroke="#E4B27D" strokeLinecap="round" strokeWidth="7" />
          <circle cx="250" cy="112" fill="#E4B27D" r="42" stroke="#1D1917" strokeWidth="5" />
          <path d="M218 82c-34-8-62 0-72 22 18 16 46 14 66-2" fill="#B97F4B" stroke="#1D1917" strokeWidth="5" />
          <circle cx="262" cy="104" fill="#1D1917" r="5.5" />
          <ellipse cx="288" cy="114" fill="#1D1917" rx="9" ry="7" />
          <path d="M266 130c10 16 24 16 26 0" fill="#EC727C" stroke="#1D1917" strokeWidth="4" />
          <path d="M218 140l24 20" stroke="#E02826" strokeLinecap="round" strokeWidth="12" />
        </g>
        <g className="float-ball" transform="translate(316 156)">
          <circle cx="0" cy="0" fill="#F3E42D" r="24" stroke="#1D1917" strokeWidth="4" />
          <path d="M-16 -15c10 9 10 21 0 30M16 -15c-10 9-10 21 0 30" fill="none" stroke="#9C9219" strokeWidth="3.5" />
        </g>
      </svg>
    );
  }
  if (scene === "tilt") {
    return (
      <svg className={className} viewBox="0 0 380 300" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="190" cy="240" fill="#DC9BA5" opacity="0.55" rx="108" ry="18" />
        <path d="M134 236c0-48 22-82 56-82s56 34 56 82H134Z" fill="#FFFDF6" stroke="#1D1917" strokeWidth="5" />
        <g transform="translate(190 132) rotate(-18)">
          <ellipse cx="0" cy="0" fill="#FFFDF6" rx="64" ry="54" stroke="#1D1917" strokeWidth="5" />
          <path d="M-50 -30c-18-28-2-54 18-34l16 24M50 -30c18-28 2-54-18-34l-16 24" fill="#DBD0BA" stroke="#1D1917" strokeWidth="5" />
          <circle cx="-20" cy="-4" fill="#1D1917" r="9" />
          <circle cx="-17" cy="-8" fill="#FFF" r="3" />
          <circle cx="20" cy="-4" fill="#1D1917" r="9" />
          <circle cx="23" cy="-8" fill="#FFF" r="3" />
          <ellipse cx="0" cy="16" fill="#1D1917" rx="12" ry="8" />
          <path d="M-16 32c8 8 24 8 32 0" fill="none" stroke="#1D1917" strokeLinecap="round" strokeWidth="4.5" />
        </g>
        <path d="M150 180c24 14 56 14 80 0" stroke="#E02826" strokeLinecap="round" strokeWidth="14" />
        <text className="float-question" fill="#E02826" fontFamily="sans-serif" fontSize="50" fontWeight="900" x="266" y="90">?</text>
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 380 300" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="190" cy="236" fill="#DC9BA5" opacity="0.55" rx="124" ry="20" />
      <path d="M126 230c4-56 26-92 64-92s60 36 64 92H126Z" fill="#C96A44" stroke="#1D1917" strokeWidth="5" />
      <path d="M164 166c16 16 36 16 52 0l-6 64h-40l-6-64Z" fill="#FFFDF6" />
      <ellipse cx="190" cy="118" fill="#C96A44" rx="56" ry="50" stroke="#1D1917" strokeWidth="5" />
      <path d="M138 94c-20 10-32 32-22 60 12 12 26 6 30-12M242 94c20 10 32 32 22 60-12 12-26 6-30-12" fill="#964628" stroke="#1D1917" strokeWidth="5" />
      <path d="M162 114c6-8 16-8 22 0M196 114c6-8 16-8 22 0" fill="none" stroke="#1D1917" strokeLinecap="round" strokeWidth="5" />
      <ellipse cx="190" cy="132" fill="#1D1917" rx="11" ry="7.5" />
      <path d="M172 146c12 10 24 10 36 0" fill="none" stroke="#1D1917" strokeLinecap="round" strokeWidth="4.5" />
      <path d="M148 166c28 14 56 14 84 0" stroke="#E02826" strokeLinecap="round" strokeWidth="14" />
      <path className="float-heart" d="M170 46c0-11 15-15 20-4 5-11 20-7 20 4 0 15-20 26-20 26s-20-11-20-26Z" fill="#E02826" />
    </svg>
  );
}

// Upgraded detailed pastel editorial illustrations for the 4 tilted "HOW IT WORKS?" cards!
export function StepCardArt({ step }: { step: 1 | 2 | 3 | 4 }) {
  if (step === 1) {
    return (
      <svg aria-hidden="true" viewBox="0 0 280 220" xmlns="http://www.w3.org/2000/svg">
        <rect fill="#E8E4F3" height="220" width="280" />
        {/* Desk swatches & creative canvas */}
        <circle cx="52" cy="54" fill="#F0C36E" r="14" stroke="#1D1917" strokeWidth="3" />
        <circle cx="84" cy="40" fill="#EC8EA2" r="10" stroke="#1D1917" strokeWidth="3" />
        <circle cx="110" cy="54" fill="#895A3E" r="9" stroke="#1D1917" strokeWidth="2.5" />
        <rect fill="#FFFFFF" height="122" rx="14" stroke="#1D1917" strokeWidth="4" transform="rotate(-5 140 120)" width="152" x="64" y="64" />
        {/* Little custom pup being drawn */}
        <circle cx="140" cy="116" fill="#F0C36E" r="32" stroke="#1D1917" strokeWidth="3.5" />
        <path d="M110 100c-14 8-18 28-6 38 6 4 12 0 14-10M170 100c14 8 18 28 6 38-6 4-12 0-14-10" fill="#C9923F" stroke="#1D1917" strokeWidth="3.5" />
        <circle cx="129" cy="113" fill="#1D1917" r="3.5" />
        <circle cx="151" cy="113" fill="#1D1917" r="3.5" />
        <ellipse cx="140" cy="124" fill="#1D1917" rx="6" ry="4" />
        <path d="M126 154c10 8 20 8 30 0" stroke="#E02826" strokeLinecap="round" strokeWidth="6" />
        {/* Pencil */}
        <g transform="translate(216 96) rotate(32)">
          <rect fill="#F3E42D" height="72" rx="5" stroke="#1D1917" strokeWidth="3" width="14" x="0" y="0" />
          <path d="M0 72l7 14 7-14Z" fill="#FFFDF6" stroke="#1D1917" strokeWidth="3" />
        </g>
        <path d="M206 48c0-7 9-9 12-2 3-7 12-5 12 2 0 9-12 15-12 15s-12-6-12-15Z" fill="#E02826" />
      </svg>
    );
  }
  if (step === 2) {
    return (
      <svg aria-hidden="true" viewBox="0 0 280 220" xmlns="http://www.w3.org/2000/svg">
        <rect fill="#EDE6F5" height="220" width="280" />
        {/* Phone frames with cute dog chat bubbles */}
        <g transform="rotate(-8 102 122)">
          <rect fill="#5FAEEA" height="136" rx="18" stroke="#1D1917" strokeWidth="3.5" width="84" x="60" y="54" />
          <rect fill="#FFFFFF" height="28" rx="10" width="62" x="71" y="72" />
          <rect fill="#E02826" height="24" rx="10" width="54" x="80" y="108" />
          <rect fill="#FFFFFF" height="22" rx="10" width="60" x="71" y="140" />
        </g>
        <g transform="rotate(8 182 120)">
          <rect fill="#FFFFFF" height="136" rx="18" stroke="#1D1917" strokeWidth="3.5" width="84" x="140" y="52" />
          <circle cx="182" cy="96" fill="#F0C36E" r="22" stroke="#1D1917" strokeWidth="3" />
          <circle cx="175" cy="93" fill="#1D1917" r="2.6" />
          <circle cx="189" cy="93" fill="#1D1917" r="2.6" />
          <ellipse cx="182" cy="101" fill="#1D1917" rx="4.5" ry="3" />
          <rect fill="#F3C6CC" height="14" rx="7" width="54" x="155" y="130" />
          <rect fill="#E02826" height="14" rx="7" width="44" x="160" y="152" />
        </g>
        <circle cx="236" cy="44" fill="#F3E42D" r="14" stroke="#1D1917" strokeWidth="3" />
      </svg>
    );
  }
  if (step === 3) {
    return (
      <svg aria-hidden="true" viewBox="0 0 280 220" xmlns="http://www.w3.org/2000/svg">
        <rect fill="#F7DCE1" height="220" width="280" />
        {/* Big central mic & barking sound waves */}
        <circle cx="140" cy="112" fill="#FFFFFF" r="72" opacity="0.65" />
        <path d="M54 88c-12 16-12 36 0 52M38 76c-18 22-18 54 0 76M226 88c12 16 12 36 0 52M242 76c18 22 18 54 0 76" fill="none" stroke="#E02826" strokeLinecap="round" strokeWidth="5.5" />
        <circle cx="140" cy="112" fill="#E02826" r="46" stroke="#1D1917" strokeWidth="4" />
        <rect fill="#FFFFFF" height="36" rx="10" width="20" x="130" y="84" />
        <path d="M118 110a22 22 0 0 0 44 0M140 132v14M128 146h24" fill="none" stroke="#FFFFFF" strokeLinecap="round" strokeWidth="5" />
        <rect fill="#294E6E" height="28" rx="14" stroke="#1D1917" strokeWidth="3" width="84" x="98" y="172" />
        <text fill="#FFFFFF" fontFamily="sans-serif" fontSize="12" fontWeight="900" x="115" y="191">WOOF!</text>
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 280 220" xmlns="http://www.w3.org/2000/svg">
      <rect fill="#FCE5C4" height="220" width="280" />
      <g transform="rotate(-5 140 112)">
        <rect fill="#F2F0E4" height="142" rx="14" stroke="#1D1917" strokeWidth="4" width="194" x="43" y="42" />
        <circle cx="182" cy="108" fill="#F3C6CC" r="42" />
        <circle cx="182" cy="108" fill="#F0C36E" r="24" stroke="#1D1917" strokeWidth="3" />
        <circle cx="174" cy="104" fill="#1D1917" r="2.6" />
        <circle cx="190" cy="104" fill="#1D1917" r="2.6" />
        <ellipse cx="182" cy="113" fill="#1D1917" rx="4.5" ry="3" />
        <rect fill="#E02826" height="14" rx="4" width="66" x="62" y="64" />
        <rect fill="#294E6E" height="8" rx="4" width="52" x="62" y="90" />
        <rect fill="#5D514B" height="7" rx="3.5" opacity="0.55" width="60" x="62" y="110" />
        <rect fill="#E02826" height="18" rx="9" width="56" x="62" y="144" />
      </g>
      <circle cx="230" cy="48" fill="#F3E42D" r="15" stroke="#1D1917" strokeWidth="3" />
    </svg>
  );
}

// ================================================================
// MASSIVELY UPGRADED CustomDogAvatar!
// Supports 6 ears, 5 furs, 5 tails, 4 builds, 7 markings, 6 eyes,
// 8 neck accessories, 7 headwear extras, accent colors & moods!
// ================================================================

type CustomDogAvatarProps = {
  appearance: DogAppearance;
  mood?: DogMood;
  name?: string;
  className?: string;
  svgRef?: RefObject<SVGSVGElement | null>;
  onClick?: () => void;
};

export function CustomDogAvatar({
  appearance,
  mood = "idle",
  name = "your dog",
  className = "",
  svgRef,
  onClick,
}: CustomDogAvatarProps) {
  const {
    coatColor,
    shadeColor,
    accentColor = "#FFFDF6",
    furStyle,
    earStyle,
    tailStyle = "plume",
    bodyStyle,
    marking,
    expression,
    accessory,
    headwear = "none",
    accessoryColor,
  } = appearance;

  const isDark = isColorDark(coatColor);
  const ink = "#1C1715";
  const eyeInk = isDark ? "#FAF5EA" : "#1C1715";

  const bodyScaleX = bodyStyle === "sausage" ? 1.2 : bodyStyle === "floof" ? 1.16 : bodyStyle === "buddy" ? 1.04 : 0.94;
  const bodyScaleY = bodyStyle === "sausage" ? 0.85 : bodyStyle === "puppy" ? 0.92 : bodyStyle === "floof" ? 1.05 : 1;
  const headY = bodyStyle === "sausage" ? 196 : bodyStyle === "puppy" ? 174 : 168;
  const headScale = bodyStyle === "puppy" ? 1.07 : bodyStyle === "sausage" ? 0.96 : 1;

  const isSpeaking = mood === "speaking" || mood === "bark";
  const isListening = mood === "listening";
  const isExcited = mood === "excited" || mood === "playful" || mood === "proud";
  const isSleepy = mood === "sleepy" || mood === "comfort";
  const isLove = mood === "love";

  return (
    <svg
      aria-label={`Illustrated portrait of ${name}`}
      className={`custom-pup-svg mood-${mood} ${className}`}
      fill="none"
      onClick={onClick}
      ref={svgRef}
      role="img"
      viewBox="0 0 420 420"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Ground shadow */}
      <ellipse className="pup-shadow" cx="210" cy="380" fill={ink} opacity="0.11" rx="110" ry="15" />

      {isListening && (
        <circle className="pup-listen-ring" cx="210" cy="212" opacity="0.55" r="172" stroke="#E02826" strokeDasharray="10 12" strokeWidth="4.5" />
      )}

      {/* Tail */}
      <g className="pup-tail">
        {tailStyle === "curly" && (
          <path d="M276 286c42-4 72-36 62-68-8-24-30-22-34-4-4 18 14 34-10 46" fill={coatColor} stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="6" />
        )}
        {tailStyle === "plume" && (
          <path d="M274 288c44-4 78-30 86-74 4-22-14-32-28-16-14 16-12 46-56 66" fill={coatColor} stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="6" />
        )}
        {tailStyle === "long" && (
          <path d="M274 294c48 4 86-18 98-62 4-12-8-18-16-6-12 24-40 42-80 46" fill={coatColor} stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="6" />
        )}
        {tailStyle === "nub" && (
          <ellipse cx="292" cy="296" fill={coatColor} rx="22" ry="15" stroke={ink} strokeWidth="6" transform="rotate(-18 292 296)" />
        )}
        {tailStyle === "bushy" && (
          <path d="M272 288c48-2 86-38 82-84-2-22-28-24-42-8-14 16-8 50-38 70" fill={accentColor} stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="6" />
        )}
      </g>

      {/* Body */}
      <g className="pup-body" transform={`translate(210 304) scale(${bodyScaleX} ${bodyScaleY}) translate(-210 -304)`}>
        <path
          d="M140 238c-28 24-38 66-32 108 3 18 14 28 28 28h16c10 0 18-8 18-20v-22h80v22c0 12 8 20 18 20h16c14 0 25-10 28-28 6-42-4-84-32-108H140Z"
          fill={coatColor}
          stroke={ink}
          strokeLinejoin="round"
          strokeWidth="6"
        />

        {/* Fur textures */}
        {furStyle === "shaggy" && (
          <path d="M130 290c-12 10-14 24-8 34M290 290c12 10 14 24 8 34M164 300c10 10 20 12 30 6M228 300c10 6 20 4 28-6" stroke={shadeColor} strokeLinecap="round" strokeWidth="4.5" />
        )}
        {furStyle === "fluffy" && (
          <path d="M150 246c18 32 102 32 120 0-8 26-26 42-60 42s-52-16-60-42Z" fill={accentColor} opacity="0.55" />
        )}
        {furStyle === "curly" && (
          <g fill={coatColor} stroke={ink} strokeWidth="4">
            <circle cx="140" cy="274" r="14" />
            <circle cx="280" cy="274" r="14" />
            <circle cx="132" cy="306" r="14" />
            <circle cx="288" cy="306" r="14" />
          </g>
        )}
        {furStyle === "scruffy" && (
          <path d="M118 278l-14 8 12 12M302 278l14 8-12 12M124 318l-12 12 16 6M296 318l12 12-16 6" stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="4.5" />
        )}

        {/* Markings */}
        {(marking === "chest" || marking === "tuxedo") && (
          <path d="M172 246c12 24 64 24 76 0 10 28 6 68-38 80-44-12-48-52-38-80Z" fill={accentColor} opacity={marking === "tuxedo" ? 0.96 : 0.88} />
        )}
        {marking === "spots" && (
          <g fill={shadeColor} opacity="0.82">
            <circle cx="160" cy="296" r="19" />
            <circle cx="260" cy="316" r="15" />
            <circle cx="222" cy="282" r="12" />
          </g>
        )}

        {/* Paws + optional Socks */}
        <path
          d="M170 326v38c0 9 7 15 16 15s16-6 16-15v-26M218 338v26c0 9 7 15 16 15s16-6 16-15v-38"
          fill={marking === "tuxedo" || marking === "socks" ? accentColor : coatColor}
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="6"
        />
        <path d="M180 375v-8M192 375v-8M228 375v-8M240 375v-8" stroke={ink} strokeLinecap="round" strokeWidth="3.5" />
      </g>

      {/* Neckwear */}
      {accessory !== "none" && (
        <g className="pup-accessory">
          <path d="M146 250c30 20 98 20 128 0" fill="none" stroke={accessoryColor} strokeLinecap="round" strokeWidth={accessory === "scarf" ? 20 : 15} />
          {accessory === "bandana" && (
            <path d="M166 256l44 54 44-54c-30 10-58 10-88 0Z" fill={accessoryColor} stroke={ink} strokeLinejoin="round" strokeWidth="4.5" />
          )}
          {accessory === "bowtie" && (
            <g transform="translate(210 264)">
              <path d="M0 0l-30-17v34L0 0Zm0 0l30-17v34L0 0Z" fill={accessoryColor} stroke={ink} strokeLinejoin="round" strokeWidth="4" />
              <circle cx="0" cy="0" fill={accessoryColor} r="8" stroke={ink} strokeWidth="4" />
            </g>
          )}
          {accessory === "tag" && (
            <g transform="translate(210 274)">
              <path d="M0 10c-10-6-15-16-8-22 4-3 8 0 8 3 0-3 4-6 8-3 7 6 2 16-8 22Z" fill="#F3D849" stroke={ink} strokeWidth="3.5" />
            </g>
          )}
          {accessory === "bell" && (
            <g transform="translate(210 274)">
              <circle cx="0" cy="0" fill="#F3D849" r="13" stroke={ink} strokeWidth="4" />
              <circle cx="0" cy="4" fill={ink} r="3.5" />
              <path d="M-9 -4h18" stroke={ink} strokeWidth="3" />
            </g>
          )}
          {accessory === "scarf" && (
            <path d="M236 258l14 54c-8 6-18 6-26 0l-8-48Z" fill={accessoryColor} stroke={ink} strokeLinejoin="round" strokeWidth="4.5" />
          )}
          {accessory === "leash" && (
            <path d="M208 266c-22 30-32 62-22 104 4 14 14 20 22 12" fill="none" stroke={accessoryColor} strokeLinecap="round" strokeWidth="9" />
          )}
        </g>
      )}

      {/* Head Group */}
      <g className="pup-head" transform={`translate(210 ${headY}) scale(${headScale}) translate(-210 -${headY})`}>
        {/* Ears */}
        <g className="pup-ears">
          {earStyle === "perky" && (
            <>
              <path d="M138 128c-14-50-4-94 18-90 18 4 30 34 32 64" fill={shadeColor} stroke={ink} strokeLinejoin="round" strokeWidth="6" />
              <path d="M148 106c-4-24 2-46 10-44 6 2 14 18 16 34" fill="#F2B1BC" opacity="0.72" />
              <path d="M282 128c14-50 4-94-18-90-18 4-30 34-32 64" fill={shadeColor} stroke={ink} strokeLinejoin="round" strokeWidth="6" />
              <path d="M272 106c4-24-2-46-10-44-6 2-14 18-16 34" fill="#F2B1BC" opacity="0.72" />
            </>
          )}
          {earStyle === "floppy" && (
            <>
              <path d="M138 134c-28 12-46 52-34 86 10 24 38 18 44-10l6-46" fill={shadeColor} stroke={ink} strokeLinejoin="round" strokeWidth="6" />
              <path d="M282 134c28 12 46 52 34 86-10 24-38 18-44-10l-6-46" fill={shadeColor} stroke={ink} strokeLinejoin="round" strokeWidth="6" />
            </>
          )}
          {earStyle === "button" && (
            <>
              <path d="M138 122c-22-18-44 0-34 32 6 18 24 20 34 8" fill={shadeColor} stroke={ink} strokeLinejoin="round" strokeWidth="6" />
              <path d="M282 122c22-18 44 0 34 32-6 18-24 20-34 8" fill={shadeColor} stroke={ink} strokeLinejoin="round" strokeWidth="6" />
            </>
          )}
          {earStyle === "shaggy" && (
            <>
              <path d="M142 124c-38 10-60 64-48 114 8 28 32 32 48 10l12-86" fill={shadeColor} stroke={ink} strokeLinejoin="round" strokeWidth="6" />
              <path d="M278 124c38 10 60 64 48 114-8 28-32 32-48 10l-12-86" fill={shadeColor} stroke={ink} strokeLinejoin="round" strokeWidth="6" />
            </>
          )}
          {earStyle === "halfflop" && (
            <>
              <path d="M138 128c-14-50-4-94 18-90 18 4 30 34 32 64" fill={shadeColor} stroke={ink} strokeLinejoin="round" strokeWidth="6" />
              <path d="M148 106c-4-24 2-46 10-44 6 2 14 18 16 34" fill="#F2B1BC" opacity="0.72" />
              <path d="M282 134c28 12 46 52 34 86-10 24-38 18-44-10l-6-46" fill={shadeColor} stroke={ink} strokeLinejoin="round" strokeWidth="6" />
            </>
          )}
          {earStyle === "teddy" && (
            <>
              <circle cx="132" cy="108" fill={shadeColor} r="32" stroke={ink} strokeWidth="6" />
              <circle cx="288" cy="108" fill={shadeColor} r="32" stroke={ink} strokeWidth="6" />
              <circle cx="132" cy="108" fill="#F2B1BC" opacity="0.55" r="14" />
              <circle cx="288" cy="108" fill="#F2B1BC" opacity="0.55" r="14" />
            </>
          )}
        </g>

        {/* Main head */}
        <path d="M122 166c0-54 36-86 88-86s88 32 88 86c0 52-36 88-88 88s-88-36-88-88Z" fill={coatColor} stroke={ink} strokeLinejoin="round" strokeWidth="6" />

        {/* Fur crown */}
        {furStyle === "curly" && (
          <g fill={coatColor} stroke={ink} strokeWidth="5">
            <circle cx="176" cy="86" r="22" />
            <circle cx="210" cy="78" r="24" />
            <circle cx="244" cy="86" r="22" />
          </g>
        )}
        {(furStyle === "shaggy" || furStyle === "scruffy") && (
          <g stroke={ink} strokeLinecap="round" strokeWidth="4">
            <path d="M194 84c-5 11-7 19-5 27M212 80c0 12 2 21 5 30M230 86c6 10 11 17 13 24" />
            <path d="M132 184c-10 4-16 10-20 18M288 184c10 4 16 10 20 18" />
          </g>
        )}
        {furStyle === "fluffy" && (
          <path d="M188 82c10-18 34-18 44 0" fill={coatColor} stroke={ink} strokeLinecap="round" strokeWidth="5" />
        )}

        {/* Markings */}
        {(marking === "spots" || marking === "patch") && (
          <ellipse cx="168" cy="158" fill={accentColor === "#FFFDF6" ? shadeColor : accentColor} opacity="0.88" rx="30" ry="24" />
        )}
        {marking === "tuxedo" && (
          <path d="M170 202c0-26 80-26 80 0 0 28-16 48-40 48s-40-20-40-48Z" fill={accentColor} />
        )}
        {marking === "brows" && (
          <g fill={accentColor === "#FFFDF6" ? "#E8B76F" : accentColor}>
            <ellipse cx="174" cy="134" rx="12" ry="6.5" transform="rotate(-12 174 134)" />
            <ellipse cx="246" cy="134" rx="12" ry="6.5" transform="rotate(12 246 134)" />
          </g>
        )}

        {/* Muzzle */}
        <ellipse cx="210" cy="206" fill={isDark ? "#534A45" : accentColor} opacity={isDark ? 0.72 : 0.78} rx="44" ry="30" />

        {/* Eyes */}
        <g className="pup-eyes">
          {isLove ? (
            <>
              <path d="M164 164c0-7 9-10 12-3 3-7 12-4 12 3 0 9-12 16-12 16s-12-7-12-16Z" fill="#E02826" />
              <path d="M232 164c0-7 9-10 12-3 3-7 12-4 12 3 0 9-12 16-12 16s-12-7-12-16Z" fill="#E02826" />
            </>
          ) : isSleepy || expression === "sleepy" ? (
            <>
              <path d="M162 166c7 8 19 8 26 0" fill="none" stroke={eyeInk} strokeLinecap="round" strokeWidth="5.5" />
              <path d="M232 166c7 8 19 8 26 0" fill="none" stroke={eyeInk} strokeLinecap="round" strokeWidth="5.5" />
            </>
          ) : expression === "happy" || isExcited ? (
            <>
              <path d="M162 170c7-11 19-11 26 0" fill="none" stroke={eyeInk} strokeLinecap="round" strokeWidth="5.5" />
              <path d="M232 170c7-11 19-11 26 0" fill="none" stroke={eyeInk} strokeLinecap="round" strokeWidth="5.5" />
            </>
          ) : expression === "wink" ? (
            <>
              <path d="M162 168c7-10 19-10 26 0" fill="none" stroke={eyeInk} strokeLinecap="round" strokeWidth="5.5" />
              <circle cx="244" cy="164" fill={eyeInk} r="10" />
              <circle cx="241" cy="160" fill="#FFF" r="3.5" />
            </>
          ) : expression === "puppyeyes" ? (
            <>
              <circle cx="175" cy="164" fill={eyeInk} r="13.5" />
              <circle cx="171" cy="159" fill="#FFF" r="4.8" />
              <circle cx="179" cy="168" fill="#FFF" r="2.2" />
              <circle cx="245" cy="164" fill={eyeInk} r="13.5" />
              <circle cx="241" cy="159" fill="#FFF" r="4.8" />
              <circle cx="249" cy="168" fill="#FFF" r="2.2" />
            </>
          ) : (
            <>
              <circle cx="176" cy="164" fill={eyeInk} r={expression === "sparkle" ? 11.5 : 9.5} />
              <circle cx="173" cy="160" fill="#FFF" r="3.6" />
              <circle cx="244" cy="164" fill={eyeInk} r={expression === "sparkle" ? 11.5 : 9.5} />
              <circle cx="241" cy="160" fill="#FFF" r="3.6" />
            </>
          )}
        </g>

        {/* Headwear Extras */}
        {headwear === "glasses" && (
          <g>
            <rect fill="#1C1715" height="28" rx="9" stroke={accessoryColor} strokeWidth="4" width="46" x="150" y="148" />
            <rect fill="#1C1715" height="28" rx="9" stroke={accessoryColor} strokeWidth="4" width="46" x="224" y="148" />
            <path d="M196 160h28" stroke={accessoryColor} strokeWidth="5" />
            <path d="M160 156l12 12M234 156l12 12" opacity="0.45" stroke="#FFF" strokeLinecap="round" strokeWidth="3" />
          </g>
        )}
        {headwear === "roundglasses" && (
          <g fill="none" stroke={accessoryColor} strokeWidth="4.5">
            <circle cx="174" cy="164" r="20" />
            <circle cx="246" cy="164" r="20" />
            <path d="M194 164h32" />
          </g>
        )}
        {headwear === "partyhat" && (
          <g>
            <path d="M180 90L210 18l30 72Z" fill={accessoryColor} stroke={ink} strokeLinejoin="round" strokeWidth="5" />
            <path d="M192 64h36" stroke="#F3E42D" strokeWidth="6" />
            <circle cx="210" cy="18" fill="#F3E42D" r="10" stroke={ink} strokeWidth="4" />
          </g>
        )}
        {headwear === "crown" && (
          <path d="M170 86l-6-38 26 20 20-26 20 26 26-20-6 38Z" fill="#F3D849" stroke={ink} strokeLinejoin="round" strokeWidth="5" />
        )}
        {headwear === "flower" && (
          <g transform="translate(154 96)">
            <circle cx="-10" cy="-8" fill={accessoryColor} r="10" stroke={ink} strokeWidth="3" />
            <circle cx="10" cy="-8" fill={accessoryColor} r="10" stroke={ink} strokeWidth="3" />
            <circle cx="-10" cy="10" fill={accessoryColor} r="10" stroke={ink} strokeWidth="3" />
            <circle cx="10" cy="10" fill={accessoryColor} r="10" stroke={ink} strokeWidth="3" />
            <circle cx="0" cy="1" fill="#F3E42D" r="8" stroke={ink} strokeWidth="3" />
          </g>
        )}
        {headwear === "buckethat" && (
          <g>
            <path d="M150 96c4-38 116-38 120 0Z" fill={accessoryColor} stroke={ink} strokeWidth="5" />
            <path d="M126 100c36 16 132 16 168 0-8-14-160-14-168 0Z" fill={accessoryColor} stroke={ink} strokeLinejoin="round" strokeWidth="5" />
          </g>
        )}

        {/* Cheeks */}
        <ellipse cx="152" cy="190" fill="#EC8EA2" opacity="0.45" rx="13" ry="8" />
        <ellipse cx="268" cy="190" fill="#EC8EA2" opacity="0.45" rx="13" ry="8" />

        {/* Nose */}
        <path d="M192 192c0-10 8-14 18-14s18 4 18 14c0 9-8 16-18 16s-18-7-18-16Z" fill="#1A1513" />
        <ellipse cx="204" cy="187" fill="#FFF" opacity="0.3" rx="6" ry="2.8" />

        {/* Mouth + animated talking jaw */}
        <g className={isSpeaking ? "pup-mouth-talk" : ""}>
          {(expression === "derpy" || isExcited || isSpeaking) && (
            <path d="M198 220c0 16 6 24 12 24s12-8 12-24Z" fill="#EC727C" stroke={ink} strokeWidth="3.5" />
          )}
          <path d="M210 207v8M188 214c7 11 15 11 22 0 7 11 15 11 22 0" fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="4.5" />
        </g>
      </g>

      {/* Mood Stickers */}
      {isLove && <path className="float-heart" d="M320 90c0-12 16-16 20-4 4-12 20-8 20 4 0 16-20 26-20 26s-20-10-20-26Z" fill="#E02826" />}
      {(mood === "excited" || mood === "playful") && (
        <g className="float-ball" transform="translate(332 96)">
          <circle cx="0" cy="0" fill="#F3E42D" r="20" stroke={ink} strokeWidth="3.5" />
          <path d="M-13 -12c8 7 8 17 0 24M13 -12c-8 7-8 17 0 24" fill="none" stroke="#9C9219" strokeWidth="3" />
        </g>
      )}
      {mood === "proud" && <text className="float-heart" fill="#E02826" fontFamily="sans-serif" fontSize="42" fontWeight="900" x="320" y="96">★</text>}
      {mood === "tilt" && <text className="float-question" fill="#E02826" fontFamily="sans-serif" fontSize="54" fontWeight="900" x="316" y="106">?</text>}
      {mood === "sleepy" && (
        <g fill="#294E6E" fontFamily="sans-serif" fontWeight="900">
          <text className="float-z" fontSize="28" x="308" y="96">Z</text>
          <text className="float-z delay-1" fontSize="20" x="334" y="72">z</text>
        </g>
      )}
      {mood === "bark" && (
        <g stroke="#E02826" strokeLinecap="round" strokeWidth="5.5">
          <path d="M322 146l24-12M328 170h26M322 194l22 14" />
        </g>
      )}
    </svg>
  );
}

function isColorDark(hex: string): boolean {
  const c = hex.replace("#", "");
  if (c.length !== 6) return false;
  return parseInt(c.slice(0, 2), 16) * 0.299 + parseInt(c.slice(2, 4), 16) * 0.587 + parseInt(c.slice(4, 6), 16) * 0.114 < 110;
}
