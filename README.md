# If Dogs Could Talk

A calm, illustrated picture-book website imagining what dogs would say if they had the words — built on warm ivory paper (`#FAF7EE`) with `Fraunces` display titles, `Instrument Serif` quotes, `DM Sans` body copy, bespoke watercolor & gouache illustrations, a looping twilight walk video, Rio's preserved silent illustrated loops, a multi-dog character studio, and a **100% browser-local, zero-API** chat, voice call, hands-free voice assistant, and playful Human ⇄ Dog translator.

## Run locally

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). **No API keys or `.env` files needed.**

## Checks

```powershell
npm run lint
npm run typecheck
npm run build
```

## What's inside

- **Art-book story homepage (`/`)** — Custom minimalist dog `BrandLogo` in header and footer, streamlined nav (`Story`, `Rio`, `Talk`, `Meet your dog`), balanced hero left column (edition tag, epigraph, chapter TOC), `Part. 01` (cerulean rooftop terrace), `Part. 02` (marigold ochre gaze), `Part. 03` (person & puppy bond with quiet whisper questions and **Hear aloud** only), looping **dusk walk video** (`dusk-walk.mp4` with play/pause toggle and reduced-motion poster fallback), and `Part. 04` (**Rio's story** editorial timeline, preserved silent illustrated loops, sacred letter for quiet reading only, and optional locally saved dogs).
- **Meet Your Dog studio (`/meet`)** — Multi-dog local kennel, 8 breed presets, 10 coat swatches + custom hex picker + private local photo color sampler, accent color, 5 fur textures, 6 ear styles, 5 tail styles, 4 builds, 7 markings, 6 expressions, 8 neckwear options, 7 headwear extras, 6 backdrops, 6 personality sliders + live archetype badge, voice pitch/rate controls, custom taught memories, and upgraded Keepsake PNG export.
- **Talk, Call & Translate studio (`/talk`)** — Private, on-device (`Private · On this device`), zero APIs:
  - **Chat & Games** — Session bond stats (Boops, Treats, Wins), `Hide the Treat` 3-cup tracking game, `Throw Fetch`, `Mood Check`, `Dog Fortune`, custom taught memories, timestamps, reset, read-aloud, and mic input.
  - **Call Your Dog** — Connecting → ringing → connected → ended flow, live timer, optional call transcript drawer, in-call actions (`Boop nose`, `Toss treat`, `Throw ball`), voice pace pills (`Calm`, `Normal`, `Zoomie`), and post-call summary card.
  - **Dog ⇄ Human Translator** — Live word-by-word ear filter with animated Attention bar, Wag RPM / Barks / Magic words, `Replay bark`, `Copy`, 4.5s local FFT sound-spectrum analyzer with countdown, and 4-group body-language cue guide (12 cards).
  - **Voice Assistant** — Breathing mic orb, live Pitch & Speed sliders, recent turns mini-history, auto-speak & continuous listening toggles.
  - **Layered Web Audio SFX** — Filtered multi-harmonic barks, breath puffs, squeak ball, crunch treat, harp chime, phone ring/pickup/hangup, sneeze, fetch, and win fanfare.
  - **Upgraded Keepsake PNG** — Framed art-book card with logo mark, serif title, accent rules, and bond counters.
- **Privacy** — Raw photos and videos in `assets/source/` stay private and ignored by Git. Only bespoke watercolor art + looping twilight MP4 (`public/assets/art/`) and stylized illustrated WebP loops/portraits (`public/assets/illustrated/`) are served.
