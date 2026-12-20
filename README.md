# If Dogs Could Talk

A single-page, illustrated story experience for the dogs who make a life feel like home. It turns a few owner-provided details into a local dog profile, a hand-drawn portrait, a gentle template conversation, and a keepsake.

## Run it locally

Requirements: Node.js 20.9 or later and npm.

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful checks:

```powershell
npm run lint
npm run typecheck
npm run build
npm start
```

All site copy is in [`app/content.ts`](./app/content.ts). The Next.js App Router page and interactive experience live in `app/`; styling uses Tailwind CSS plus the site's own responsive design tokens and components.

## What's working in this key-free version

- One responsive, scroll-led story with original SVG dog artwork, animated CSS details, and illustrated, silent WebP loops.
- A dog profile form with appearance, four personality sliders, favourite things, quirks, how you met, an optional message, and a living-or-memory choice.
- Optional photo-inspired illustration performed locally in the browser. A look description or photo chooses the coat-colour palette for an original vector dog; the original photo is not sent to a server or saved.
- A short, deterministic conversation demo. Replies use the details supplied in the form or the creator's Rio story; this version does not call an AI service and does not claim to be a real dog's voice.
- Read-aloud controls using browser speech synthesis. Nothing speaks until the visitor presses the button.
- Downloadable keepsake and an opt-in Wall of Dogs preview stored only on that device.
- A quiet Rio chapter told in an explicitly imagined first person, using only the creator's shared memories. It includes his six-to-seven months and sunny rooftop afternoons, does not show the accident, and does not claim to transmit a real message.

## Data and privacy

This starter has no database, analytics, image API, or Claude API route. Dog profiles, illustrated portraits, and wall entries use that browser's `localStorage`; they are not shared with other visitors. The delete control removes the saved profile and its portrait from local storage and removes that profile's wall entry. Browser speech is opt-in and handled by the browser.

The Wall is intentionally local-only. A real public Wall needs an explicit publish step, moderation queue, rate limiting, deletion controls, and a server-side database before it should accept public submissions.

No API key is needed to run the current demo. If Claude is added later, keep `ANTHROPIC_API_KEY` in `.env.local` for server routes and in Vercel's server-side environment variables. Never prefix it with `NEXT_PUBLIC_` or put it in browser code. Add moderation and rate limiting on the server before enabling open-ended chat.

## Local media pipeline

Original creator media belongs in `assets/source/`, which is ignored by Git. The site only references derived illustrations under `public/assets/illustrated/`, because Next.js serves static assets from `public/`. The supplied media has already been reviewed; selected, safe dog clips and photos were processed locally. Original video audio is not included in the output.

Install the optional local processor dependencies:

```powershell
python -m pip install -r requirements-media.txt
```

Process one reviewed source at a time:

```powershell
python scripts\process_media.py assets\source\your-video.mp4 --name memory-loop --start 2 --duration 3
python scripts\process_media.py assets\source\your-photo.jpg --name portrait
```

The script accepts image and video files inside `assets/source/`, creates a warm colour-quantized, outlined WebP, and writes it to `public/assets/illustrated/`. Videos become short animated WebP loops; audio is discarded. Review the source and chosen time range before processing. The script does not upload or delete originals. Visitor-uploaded photos are handled separately in the browser and are not part of this script.

To add a new scene, process it with a short `--name`, then reference `/assets/illustrated/<name>.webp` in the relevant component. Keep raw media out of commits.

## Design and conversation research

The visual direction takes broad inspiration from the reference site's playful, character-led entry and red accents, while using original dog artwork, different layouts, and original copy. Cream, blush, sky blue, and a slower dusk palette give the long page its chapter changes. Motion is decorative but restrained, and reduced-motion preferences are respected.

The conversation starters leave room for both worry and affection: what helps a dog feel safe, what an owner worries about, which routines matter, and what small behaviour feels uniquely theirs. They are invitations, not claims about what all dog owners or dogs feel.

- [Exploring fear in client-owned dogs](https://pmc.ncbi.nlm.nih.gov/articles/PMC11400136/) — owner surveys and behaviour testing around fear and anxiety.
- [The human–companion animal relationship and well-being](https://europepmc.org/article/pmc/10854534) — research on attachment and perceived responsiveness.
- [Continuing bonds after a pet dies](https://pmc.ncbi.nlm.nih.gov/articles/PMC11776356/) — a review of ways continuing bonds can comfort some bereaved owners and intensify grief for others.
- [Coping with animal companion loss](https://pmc.ncbi.nlm.nih.gov/articles/PMC11017691/) — qualitative research that discusses the loss of companionship and everyday routines.

These sources informed optional, low-pressure prompts. They are not used to diagnose a visitor or infer facts about their dog.

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import it into Vercel with the project root as the root directory.
3. Keep the default Next.js build command (`npm run build`) and output settings.
4. No environment variables are required for this version.

The current site is deployable as a demo. Shared storage, a public moderated wall, AI chat, and a hosted image-illustration service are future integrations, not enabled features.
