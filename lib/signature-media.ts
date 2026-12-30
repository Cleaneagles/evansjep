import "server-only";

// Public assets are served by the CDN, outside the server function filesystem.
type SignatureAsset =
  | "opening-desktop.mp4"
  | "opening-mobile.mp4"
  | "opening-desktop.webp"
  | "opening-mobile.webp"
  | "purpose-loop.mp4"
  | "purpose-loop-v4.mp4"
  | "purpose-architecture-desktop.mp4"
  | "purpose-architecture-mobile.mp4"
  | "purpose-architecture-desktop.webp"
  | "purpose-architecture-mobile.webp"
  | "purpose.webp"
  | "purpose-secondary.webp"
  | "focus.webp"
  | "contemplation.webp"
  | "creation.webp"
  | "enterprise.webp"
  | "impeller.webp"
  | "library.webp"
  | "understanding.webp";

export function signatureMedia(name: SignatureAsset, override?: string): string {
  return override || `/media/${name}`;
}
