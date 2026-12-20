# If Dogs Could Talk — QA Box

## What is in the site

- [x] A responsive, scroll-led landing page with original animated dog artwork.
- [x] A low-pressure “how it works” section and optional memory prompts.
- [x] Three silent, illustrated Rio loops; source footage is not served by the site.
- [x] A dog profile form with name, appearance, personality sliders, favourite things, quirks, memories, and living-or-memory tone.
- [x] An optional, on-device photo step that uses the look description or photo to choose a palette for a vector dog portrait, without uploading or retaining the source photo.
- [x] A short, imagined conversation with suggested and custom questions, read-aloud controls, and a downloadable keepsake.
- [x] Personality sliders shape the tone of custom imagined replies.
- [x] An opt-in Wall stored only in the current browser, with remove and delete controls.
- [x] Rio’s restrained, explicitly imagined first-person chapter, based on the memories shared by the creator.
- [x] Reduced-motion styling, accessible section names, labelled form controls, and a keyboard-dismissable profile dialog.

## Bugs found and fixed

- [x] Photo uploads looked like filtered photographs and clashed with the site's hand-drawn art. The browser now uses the photo only to choose a coat-colour palette for a matching vector portrait.
- [x] Saving a keepsake failed because `Image` referred to Next.js's imported component instead of the browser image element. The keepsake now uses the selected portrait (or the site's default dog), fits long names and quotes, and keeps its download URL alive long enough for the browser.
- [x] The keepsake success notice was ambiguous. It now confirms that the keepsake is ready.
- [x] Chat could answer unrelated or harmful questions as though they were dog memories. It now redirects off-topic prompts, refuses harmful requests, and responds supportively to serious distress phrases.
- [x] Personality sliders were saved but did not affect replies. The strongest owner-selected trait now adds a short, in-character line.
- [x] Escape did not dismiss the create dialog. The dialog now closes on Escape and returns to the page.
- [x] Removing a story showed the button label as the success notice. It now confirms the removal in past tense.
- [x] The smallest phone width had a two-pixel horizontal overflow from the hero orbit. The orbit is narrower below 380px.
- [x] The Rio chapter and sample conversation felt separate from the rest of the journey. The illustrated-loop and Rio sample copy now connect the walk, rooftop afternoons, and cookie memories to the conversation and the visitor's own story.
- [x] Custom vector portraits now use the same gentle breathing motion as the site's dog artwork.

## QA checks

- [x] Lint, TypeScript, and production build pass.
- [x] Create and save a profile with an optional photo; confirm only a vector SVG portrait is stored locally.
- [x] Ask an on-topic question, an unrelated question, a harmful question, and a serious-distress phrase.
- [x] Create and remove a local Wall entry; delete the saved profile and its Wall entry.
- [x] Generate a keepsake without a browser-side JavaScript error.
- [x] Check the layout at 320px, 375px, 768px, 1024px, and 1440px; verify dialog Escape handling and reduced-motion behavior.

## Intentional limits in this key-free demo

- The Wall is private to the current browser; it is not a shared public service.
- Chat uses short local templates rather than a Claude/API backend. There is no remote moderation or rate limiting.
- The photo makes a site-style vector pup using a coat-colour palette; it does not identify a breed or reproduce the dog's exact likeness.
- Read-aloud uses voices available in the visitor's browser; no custom TTS voice or sound design is included.

These are scope choices for the free, local-first version, not unresolved QA bugs.
