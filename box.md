# If Dogs Could Talk — QA Checklist

- [x] Added minimalist dog `BrandLogo` in header, footer, and Keepsake PNG card.
- [x] Switched hero `"IF DOGS COULD TALK"` display font to `Fraunces` (`--font-book-title`), keeping `Instrument Serif` + `DM Sans`.
- [x] Streamlined header nav to `Story`, `Rio`, `Talk`, and `Meet your dog` (removed duplicate link).
- [x] Balanced hero left column with edition tag, hairline rule, epigraph, and 4-chapter TOC.
- [x] Preserved ALL 5 watercolor/gouache paintings in `public/assets/art/` and ALL 8 stylized illustrated WebPs in `public/assets/illustrated/` — zero raw videos, zero raw photos, zero accident media in `public/`.
- [x] Simplified `Part. 03` ("Ask one quiet question") to keep **only** `◖ Hear aloud` (removed `Open full conversation →` and `Call your dog →`).
- [x] Replaced dusk interlude static image with looping `public/assets/art/dusk-walk.mp4` (`video/mp4`, poster fallback, play/pause toggle).
- [x] Elevated `Part. 04` (`Rio's story`) with editorial `01..04` timeline and kept **"A letter I wish I could hear"** strictly for quiet reading (removed `Talk with Rio` and `Call Rio →`).
- [x] Upgraded `/talk` across all 4 tabs (`Chat & Games`, `Call Your Dog`, `Dog ⇄ Human`, `Voice Assistant`), privacy label (`Private · On this device`), layered Web Audio SFX, and Keepsake PNG export.
- [x] Verified zero API routes or keys (`/api/chat` returns `404`).
- [x] Mobile polish: placed active `/talk` panel above the live stage card on narrow screens and aligned `/talk` tabs in a clean 2×2 grid at `<= 520px`.
- [x] Pre-populated initial `Dog ⇄ Human` translation preview silently on load (no autoplay sound) so stats, progress bar, and ear tokens appear immediately.
