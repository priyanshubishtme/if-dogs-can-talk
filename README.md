# If Dogs Could Talk

An illustrated story experience for the dogs who make a life feel like home. It turns owner-provided details into a private dog profile, a playful portrait, a gentle imagined conversation, and a keepsake.

## Run it locally

Requirements: Node.js 20.9 or later and npm.

```powershell
npm install
npm run dev
```

Open the **Local** URL printed by `next dev` (usually [http://localhost:3000](http://localhost:3000); Next.js may choose another port if that one is already in use). Chat lives on `/talk`.

Claude is optional. To use it for chat, copy `.env.example` to `.env.local`, add your Anthropic API key, and restart the dev server:

```powershell
Copy-Item .env.example .env.local
```

Without a key, chat uses the local personalized preview. Never put the key in a `NEXT_PUBLIC_` variable or browser code.

Useful checks:

```powershell
npm run lint
npm run typecheck
npm run build
npm start
```

All site copy is in [`app/content.ts`](./app/content.ts). The Next.js App Router page and interactive experience live in `app/`; styling uses Tailwind CSS plus the site's own responsive design tokens and components.

## What's working

- Responsive, scroll-led story with original SVG dog artwork, reduced-motion support, and user-controllable, silent WebP loops illustrated from Rio's clips.
- A three-step dog profile flow for appearance, personality, favourites, quirks, shared memories, and living-or-memory tone.
- Optional photo sampling happens in the browser and only chooses a coat-colour palette for an original vector drawing. It does not create a faithful AI illustration; the uploaded original is not uploaded or saved.
- A dedicated `/talk` page holds the dog conversation, with a visible text composer, suggested questions, voice input, and spoken replies. The chat route validates input, applies basic safety checks and a per-process rate limit, then uses Claude when `ANTHROPIC_API_KEY` is configured. Without a key, visitors can still try a clearly labelled, profile-aware local preview; the page reports that Claude is not connected rather than implying an AI model is active.
- “Meet your dog” opens a dedicated new tab at `/meet`; its guided portrait flow is designed as a split editorial panel and moves into `/talk` after saving.
- Voice turns use browser speech recognition for a spoken question and browser speech synthesis to read the reply aloud. Text input remains available when voice recognition is unsupported. Voice is user-initiated; browser speech services may process transcription.
- Downloadable keepsake and an opt-in, browser-local Wall of Dogs preview.
- A quiet Rio chapter told in an explicitly imagined first person, using only the creator's shared memories. It does not show the accident or claim to transmit a real message.

## Data and privacy

Dog profiles, generated vector portraits, and wall entries use the visitor's `localStorage`; they are not shared with other visitors. The delete control removes the saved profile and its local-wall entry. Photos are read locally to sample a colour and are not uploaded. Browser speech is opt-in.

Without chat-service consent, the conversation is generated in the browser and is not sent to the server. After the visitor opts in, requests go to this site's `/api/chat` route with profile details, the current question, and a few recent turns. The route does not persist them. If Claude is configured, the route forwards that chat request to Anthropic; review Anthropic's data terms before enabling it for visitors. The basic rate limiter lives in process memory, so it resets on restarts and is not shared across serverless instances. Use a managed store (such as Redis/Vercel KV) and stronger moderation before exposing this to significant public traffic.

The chat status endpoint checks whether a server-side Claude key is configured; it never returns the key itself. To enable open-ended AI replies, put `ANTHROPIC_API_KEY` in `.env.local` and restart the server. When Claude is available, visitors must explicitly opt in before dog details and messages are sent to Anthropic.

The Wall is intentionally local-only. A real public Wall still needs a database, explicit publication consent, a moderation queue, durable rate limiting, and deletion controls before it should accept public submissions.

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

The script accepts image and video files inside `assets/source/`, creates a warm colour-quantized, outlined WebP, and writes it to `public/assets/illustrated/`. Videos become short animated WebP loops; audio is discarded. Review the source and chosen time range before processing. The script does not upload or delete originals. Visitor-uploaded photos are handled separately in the browser and are not part of this script. This local pipeline is not an image-generation API; visitor portraits are simple vector illustrations with a sampled coat palette.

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
4. Add `ANTHROPIC_API_KEY` as a server-side environment variable only if you want Claude-backed chat. `ANTHROPIC_MODEL` is optional; the route has a default.

The current site is deployable as a privacy-first demo. Claude chat is enabled when its key is configured; profile storage and the Wall remain browser-local. There is no hosted image-illustration service, database, public moderation queue, or server-side TTS in this version.
