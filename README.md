# If Dogs Could Talk

A calm, illustrated picture-book website imagining what dogs would say if they had the words — built on warm ivory paper (`#FAF7EE`) with `Fraunces` display titles, `Instrument Serif` quotes, `DM Sans` body copy, bespoke watercolor & gouache illustrations, Rio's preserved silent illustrated loops, a multi-dog character studio, and a **100% browser-local, zero-API** keepsake chat. Ready to deploy straight to Vercel with zero environment variables.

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

- **Art-book story homepage (`/`)** — Custom minimalist dog `BrandLogo` in header and footer, streamlined nav (`Story`, `Rio`, `Talk`, `Meet your dog`), clean poetic hero (`An imagined picture-book` + epigraph), `Part. 01` (cerulean rooftop terrace), `Part. 02` (marigold ochre gaze), `Part. 03` (person & puppy bond with quiet whisper questions and **Hear aloud** only), calm full-width typographic twilight reflection band, and `Part. 04` (**Rio's story** editorial timeline, preserved silent illustrated loops, sacred letter for quiet reading only, and optional locally saved dogs).
- **Meet Your Dog studio (`/meet`)** — Multi-dog local kennel, 8 breed presets, 10 coat swatches + custom hex picker + private local photo color sampler, accent color, 5 fur textures, 6 ear styles, 5 tail styles, 4 builds, 7 markings, 6 expressions, 8 neckwear options, 7 headwear extras, 6 backdrops, 6 personality sliders + live archetype badge, voice pitch/rate controls, custom taught memories, and Keepsake PNG export.
- **One Calm Keepsake Chat (`/talk`)** — Private, zero-API, two-column layout:
  - **Keepsake Portrait / Photo Card** — Shows Rio's preserved illustrated portrait or your custom dog, `Here with me` / `In memory` switch, prominent **`Build your own dog →`** / **`Edit [Name] →`** button, plus **`Add photo`** (local-only preview, never uploaded) and **`Save card PNG`** buttons.
  - **7 Predefined Conversation Setups** — `Good memories`, `Quiet evening`, `Morning walk`, `If today was heavy`, `Tiny mischief`, `A letter for today`, and `Small questions`, each with 8 tailored prompts (4 shown at a time with **`More ideas ↻`**), contextual follow-ups, `Copy`, `◖ Hear aloud`, `Auto-read`, `Save note` (`.txt`), optional voice dictation, `+ Memory` (custom dogs), and `Start fresh`.
- **Privacy** — Raw photos and videos in `assets/source/` stay private and ignored by Git. Only bespoke watercolor art (`public/assets/art/`) and stylized illustrated WebP loops/portraits (`public/assets/illustrated/`) are served.
