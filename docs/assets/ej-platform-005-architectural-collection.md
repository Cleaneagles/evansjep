# EJ-PLATFORM-005 — Architectural collection asset register

**Collection:** 16 distinct conceptual architectural editorial images.
**Visual direction:** architectural, cinematic, intellectual, purposeful, enduring.
**Palette:** Obsidian `#111519`, Graphite `#29343C`, Architectural Steel `#637D8A`, Platinum `#CBD3D7`, Refined Ivory `#F4F3EF`.

## Creative direction

Create a coherent, premium editorial photography collection emphasizing monumental geometry, sculptural concrete and natural stone, contemporary architectural forms, believable natural light, deep shadows, precision-engineered structures, glass, steel, graphite surfaces, minimalist interiors, symmetry, depth, and restrained cool-neutral materials.

Avoid generic stock-photo aesthetics, watermarks, repeated compositions, oversaturation, impossible structures, excessive CGI gloss, embedded text, logos, people, and identifiable real properties. These are conceptual architectural illustrations, not depictions of Evans Jep's property or real buildings.

## Asset register

| # | Canonical asset name | Placement | Required composition |
|---|---|---|---|
| 01 | `ej-architecture-hero` | Homepage cinematic hero poster | Panoramic monumental architectural frame, dramatic but believable light, generous text-safe negative space |
| 02 | `ej-architecture-light` | Homepage introduction | Wide interior with sculptural daylight and refined concrete |
| 03 | `ej-architecture-geometry` | Founder identity preview | Portrait-oriented geometric facade, precise lines and depth |
| 04 | `ej-architecture-monument` | Biography introduction | Monumental stone/concrete structure, human-scale architecture without people |
| 05 | `ej-architecture-heritage` | Biography editorial chapter | Quiet material study, layered stone, tactile surface and shadow |
| 06 | `ej-architecture-institution` | PECTRAN introduction | Institutional exterior, restrained civic scale and symmetry |
| 07 | `ej-architecture-structure` | PECTRAN institutional page | Structural concrete and steel composition, vertical emphasis |
| 08 | `ej-architecture-enterprise` | Ventures and independent enterprises | Contemporary commercial architecture, glass and graphite |
| 09 | `ej-architecture-precision` | Engineering Library | Precision detail, engineered joints, repeated geometry |
| 10 | `ej-architecture-systems` | Research and architecture | Interlocking spatial systems, layered perspective |
| 11 | `ej-architecture-perspective` | Focus and selected projects | Deep vanishing point, disciplined perspective and scale |
| 12 | `ej-architecture-knowledge` | Insights and publications | Minimalist reading/interior architecture, soft daylight, no visible text |
| 13 | `ej-architecture-contemplation` | Faith and personal philosophy | Quiet contemplative interior, light and shadow, no religious iconography unless separately approved |
| 14 | `ej-architecture-horizon` | Long-term vision | Expansive architectural horizon, panoramic composition |
| 15 | `ej-architecture-collaboration` | Collaboration and contact | Shared institutional space, balanced composition, welcoming but restrained |
| 16 | `ej-architecture-signature` | Footer and closing composition | Distinctive signature architectural detail, dark tonal finish and strong negative space |

## Required delivery layout

Use a stable canonical location, subject to confirmation against the repository's existing asset conventions before implementation:

```
public/
  images/
    architecture/
      masters/
        ej-architecture-hero.png
        ...
      desktop/
        ej-architecture-hero.webp
        ...
      mobile/
        ej-architecture-hero.webp
        ...
      manifest.json
```

Do not duplicate an existing canonical image directory if the repository already has an equivalent media convention. Preserve the approved asset names in the manifest regardless of final folder choice.

## Technical delivery requirements

- Retain high-resolution source masters, ideally 4K-class or larger where the composition benefits.
- Produce optimized WebP or AVIF derivatives at responsive widths appropriate to the actual layout.
- Create mobile crops with individually reviewed focal points; do not rely on blind center crops.
- Hero poster must load before noncritical media and remain a useful fallback if video is blocked.
- Lazy-load noncritical below-the-fold images.
- Provide meaningful alt text for informative images and empty alt text for decorative images.
- Record dimensions, format, file size, crop/focal point, creation method, source/license or generation provenance, and verification status.
- No watermark, no embedded typography, no brand marks.

## Provenance register

| Asset | Origin / license | Master verified | Desktop derivative | Mobile derivative | Alt text approved |
|---|---|---|---|---|---|
| 01 | Pending production and provenance review | No | No | No | No |
| 02 | Pending production and provenance review | No | No | No | No |
| 03 | Pending production and provenance review | No | No | No | No |
| 04 | Pending production and provenance review | No | No | No | No |
| 05 | Pending production and provenance review | No | No | No | No |
| 06 | Pending production and provenance review | No | No | No | No |
| 07 | Pending production and provenance review | No | No | No | No |
| 08 | Pending production and provenance review | No | No | No | No |
| 09 | Pending production and provenance review | No | No | No | No |
| 10 | Pending production and provenance review | No | No | No | No |
| 11 | Pending production and provenance review | No | No | No | No |
| 12 | Pending production and provenance review | No | No | No | No |
| 13 | Pending production and provenance review | No | No | No | No |
| 14 | Pending production and provenance review | No | No | No | No |
| 15 | Pending production and provenance review | No | No | No | No |
| 16 | Pending production and provenance review | No | No | No | No |

## Acceptance checklist

- [ ] Sixteen visually distinct masters exist.
- [ ] Each asset matches its intended editorial placement.
- [ ] No image is represented as a real building or founder photograph.
- [ ] Provenance and license/generation method are recorded for every image.
- [ ] Desktop and mobile crops are individually reviewed.
- [ ] Responsive derivatives and file sizes are recorded.
- [ ] Alt text is reviewed; decorative images use empty alt.
- [ ] No image duplicates another composition.
- [ ] Hero poster and fallback behavior are tested.
