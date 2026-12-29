# EJ-PUBLIC-EXPERIENCE-003 — motion and commercial discovery

Baseline: draft PR #34, b1e6c0b8ab7ccd949d977f6e7b524ac6aa4a38f9. Previous CI run 52601738956 failed two browser checks (desktop Library active link and accessible CTA name). Changes restore the link and make the new commercial CTA's visible text its accessible name.

## Benchmark decisions

- [Linear](https://linear.app/) (live inspection) uses progressive entry and distinct self-service / sales actions. Apply restrained chapter/route settling and one persistent commercial access point.
- [Apple fluid interface principles](https://developer.apple.com/videos/play/wwdc2018/803/) emphasize direct, responsive interaction. Apply motion that responds to the user's own scroll; no scroll hijack or pinned sequences. This is a principle reference, not a claim about Apple's current web implementation.
- [Stripe pricing](https://stripe.com/pricing) distinguishes start-now and custom-quote journeys. Apply self-guided knowledge vs professional scoped work; no checkout or price claims.
- [James Clear](https://jamesclear.com/atomic-habits) pairs freely useful material with a clearly identifiable publication; [Farnam Street](https://fs.blog/membership/) adds paid learning benefits. Future publishing/membership only after editorial and operational acceptance.
- [Motion documentation](https://motion.dev/docs/scroll) and native [CSS scroll-driven animations](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations) inform the original interaction. No borrowed interface, proprietary assets, new dependencies, video or third-party scripts.

## Motion contract

Static content remains visible without JavaScript. Existing observer-based one-time settling is the fallback; supported browsers use native scroll-linked transform of decorative chapter imagery, with varied mobile chapter heights and alternating desktop alignment. Gentle entry on editorial heroes; no full-page overlay. All new animation respects OS reduced motion, manual motion off and available Data Saver signal. Keyboard focus cancels hero settling. No new scroll listeners.

## Commercial contract

Prominent Work with me CTA, opening orientation link, and homepage service selection draw from the existing registered catalogue. Prioritize website design, commerce and digital products; remaining services are reachable from all-services. Existing detail pages, device-local briefs, validation and proposal stages are reused. Existing free roadmap/practice-to-service paths remain in place. The contact link is labeled as information rather than a promise of submission.

Sequence: free resource -> service scope -> local project brief -> gated correspondence -> qualification -> written scope and agreed quotation -> contract and authorized invoice/payment -> validated delivery and separately agreed support. Commercial execution remains gated; no live payment, real lead submission, client data, new contact disclosure or infrastructure changes. No prices, conversion claims or completed-client claims are introduced.

## Acceptance

Exact candidate CI must confirm lint, types, unit tests, build, browser reflow, keyboard navigation, accessibility and reduced motion. New tests cover the commercial header at mobile and desktop, links into the registered catalogue, and native scroll enhancement with static fallback. Android touch and device-specific performance remain independent review requirements. No production promotion or main merge.
