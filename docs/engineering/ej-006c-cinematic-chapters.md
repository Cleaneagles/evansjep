# EJ-006C — cinematic founder transition and practical discovery

Scope: protected review branch only. No main merge, production release, production services or payment changes.

## Visual decisions

- Opening: registered architectural stills `/media/purpose.webp` (desktop) and `/media/purpose-secondary.webp` (mobile). The old rough stairs moving shot is replaced by a restrained 12-second photographic settling movement. This is animation of registered stills; it is not new native video footage. The existing native desktop/mobile architecture film remains in the biography sequence. No founder photo is included in the opening architecture shot.
- Founder follows immediately, edge-to-edge; the supplied brown portrait is integrated into the chapter behind the copy, with a directional petrol scrim. The white attire portraits remain on the biography.
- Enterprise, current work, creation, understanding and contemplation retain their registered original photographs as environmental backgrounds with contrasting content.
- The gold and informal portrait are backgrounds of the interests and personal formation chapters. No alteration to the subject's features or color grading was performed.
- All three new assets are supplied directly by the site owner for this preview; source images are not installed alongside the optimized derivatives.

## Registered additions

| File | Source | Optimized bytes | SHA-256 |
| --- | --- | ---: | --- |
| founder-reflection.webp | 647.png | 56552 | 8190d3d712b40287bf4a45114637d251af586cee041e154aea634fb3bf882b79 |
| founder-heritage-gold.webp | 1000058647.png | 59734 | ebdda459fa1b7b6d955abac86f58b5e1d4efaaf52af57be206b0086cbc931360 |
| founder-personal.webp | 1000032363.webp | 68484 | 0b43700893cf53e07b7835596ccc2a922f482928d1fce4ef0a3fe6d86297b99b |

## Benchmark synthesis (public descriptions; no proprietary code or visuals copied)

- [Steven.com design case study](https://www.itsoffbrand.com/our-work/steven-com): cinematic scrolling, motion with structural clarity and adaptive mobile composition. Apply restrained image movement and chapter hierarchy, not the original 3D interface.
- [Tobias van Schneider](https://vanschneider.com/) and [Narrow Labs design review](https://www.narrowlabs.design/website-inspiration/tobias-van-schneider): transitions across distinct editorial environments and disciplined color contrast. Apply the same general design principles through Evans Jep's own media and palette.
- [Ali Abdaal](https://aliabdaal.com/): visitors can enter an experience based on their goal. Expand descriptions of existing practical routes.
- [Simon Sinek](https://simonsinek.com/our-why): move from personal purpose to practical learning and institutional direction.
- [Chris Do / The Futur](https://thefutur.com/people/chris-do): founder story connects biography, work, education and useful resources. Connect real existing Evans Jep material rather than claiming completed projects.

Live observation of Tobias’s homepage confirmed a progressive founder portrait reveal. Evans Jep uses a smaller, image-only two-second settling movement as chapters enter, with content always visible. No attempt was made to reproduce the sites' exact interaction implementation. Motion respects OS reduced motion, data saver, and the existing persistent setting. No scroll locking or hidden initial text.

## Verification

Run lint, typecheck, unit tests, build, browser/axe checks, and preview review on the exact commit. The changed tests reflect the explicitly revised architecture opening and retain native video verification in the biography. New checks exercise full-bleed background geometry and real portrait decoding. The production branch is unchanged.
