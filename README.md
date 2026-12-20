# If Dogs Could Talk

A calm, illustrated picture-book website imagining what dogs would say if they had the words — built on warm ivory paper (`#FAF7EE`) with `Fraunces` display titles, `Instrument Serif` quotes, `DM Sans` body copy, bespoke watercolor & gouache illustrations, a looping twilight walk video, Rio's preserved silent illustrated loops, a multi-dog character studio, and a **100% browser-local, zero-API** keepsake chat.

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
- **Meet Your Dog studio (`/meet`)** — Multi-dog local kennel, 8 breed presets, 10 coat swatches + custom hex picker + private local photo color sampler, accent color, 5 fur textures, 6 ear styles, 5 tail styles, 4 builds, 7 markings, 6 expressions, 8 neckwear options, 7 headwear extras, 6 backdrops, 6 personality sliders + live archetype badge, voice pitch/rate controls, custom taught memories, and Keepsake PNG export.
- **One Calm Keepsake Chat (`/talk`)** — Private, zero-API, zero-clutter layout with two balanced halves:
  - **Portrait / Photo Card** — Shows Rio's preserved illustrated portrait or your custom dog, optional local-only photo preview (never uploaded), `Here with me` / `In memory` tone switch, and `Save card` PNG download.
  - **Predefined Conversation Setups** — `Good memories`, `Quiet evening`, `Morning walk`, `If today was heavy`, and `Tiny mischief`, each opening with tailored lines and 4 gentle prompts adapted to real or remembered companions.
  - **Local Voice & Memory** — Quiet `◖ Hear aloud` playback, optional mic dictation, custom taught memories for your own dogs, and dog switcher when multiple dogs are saved.
- **Privacy** — Raw photos and videos in `assets/source/` stay private and ignored by Git. Only bespoke watercolor art + looping twilight MP4 (`public/assets/art/`) and stylized illustrated WebP loops/portraits (`public/assets/illustrated/`) are served.
