# If Dogs Could Talk — QA Checklist

- [x] Added minimalist dog `BrandLogo` in header, footer, and Keepsake PNG card.
- [x] Switched hero `"IF DOGS COULD TALK"` display font to `Fraunces` (`--font-book-title`), keeping `Instrument Serif` + `DM Sans`.
- [x] Streamlined header nav to `Story`, `Rio`, `Talk`, and `Meet your dog`.
- [x] Balanced hero left column with edition tag, hairline rule, epigraph, and 4-chapter TOC.
- [x] Preserved ALL 5 watercolor/gouache paintings in `public/assets/art/` and ALL 8 stylized illustrated WebPs in `public/assets/illustrated/` — zero raw videos, zero raw photos, zero accident media in `public/`.
- [x] Simplified `Part. 03` ("Ask one quiet question") to keep **only** `◖ Hear aloud`.
- [x] Replaced dusk interlude static image with looping `public/assets/art/dusk-walk.mp4` (`video/mp4`, poster fallback, play/pause toggle).
- [x] Elevated `Part. 04` (`Rio's story`) with editorial `01–04` timeline and kept **"A letter I wish I could hear"** strictly for quiet reading.
- [x] Rebuilt `/talk` into **one calm, uncluttered picture-book chat** — removed Call Your Dog, Voice Assistant, Dog ⇄ Human translator, bond counters, and games arcade.
- [x] Added framed keepsake photo/portrait card (`Add photo` local preview, `Save card` PNG, `Here with me` / `In memory` switch) alongside 5 predefined conversation setups (`Good memories`, `Quiet evening`, `Morning walk`, `If today was heavy`, `Tiny mischief`).
- [x] Removed stale `Save & Call Dog` action in `/meet` so everything flows cleanly into `/talk`.
- [x] Verified zero API routes or keys (`/api/chat` returns `404`).
