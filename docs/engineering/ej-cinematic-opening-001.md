# EJ-CINEMATIC-OPENING-001 — Five-scene signature opening

**Review candidate only.** Built on PR #35 head `c688ec0a45642e2a89d559727c92c7365516e0b4`. Do not promote to production without founder visual acceptance and successful engineering checks. No DNS, database, identity, contact submission, pricing or payment changes.

## Design and asset authority

The supplied reference direction was a luminous concrete passage, curved corridor, angular glass facade, concrete atrium and a staircase. The exact reference photographs were not available as licensed source files. Three original generated equivalents (threshold, curve and facade) were created for this review and are not documentary photographs of real buildings. Two already-published project assets are reused: `purpose-architecture-desktop.webp` and `purpose-secondary.webp`. No external media requests. The original concept frames are maintained under public/media/opening-{threshold,curve,facade}.webp; no founder portrait appears in the film. The film is an image-based animation, not newly captured 4K footage. Render from versioned source assets using `bash scripts/render-cinematic-opening.sh` with FFmpeg 7.1.6.

- Sequence: threshold → curve → facade → atrium → staircase → seamless return to threshold, **16.33s**. 24fps, H.264, no audio, slow push, half-second dissolves.
- Desktop: 1280×720, 957,910 bytes; mobile: 720×1280, 813,208 bytes. Both individually below 1MB; responsive posters are below 60KB.
- Poster-first, no preloader, readable server-rendered heading and links. Respect reduced-motion, save-data and existing persisted motion preference. Motion preference remains in menu; no added video control over the image.
- Homepage-only floating white masthead, text-only wordmark, existing menu utilities and navigation retained. The commercial CTA goes to the existing services directory rather than promising an unavailable contact submission. Faith signature is moved to the homepage footer alongside the founder's convictions link.
- Prior review accessibility issue: sample store muted subtotal and note had 1.71:1 contrast. The candidate sets foreground #435154 on white for those elements. Existing and new tests retain axe, responsive and motion assertions.

## Acceptance

Local FFmpeg decode, dimensions, duration, file size and film sequence inspected. Browser CI and review deployment still required. Confirm at 320/390/768/1363px, verify readable heading/links on all five frames, mobile/desktop playback, data-saving and reduced-motion fallback, keyboard menu, existing commercial sample interactions and all routes. Never describe the generated or reused scenes as Evans Jep buildings. Do not assert production success until the review gate passes.
