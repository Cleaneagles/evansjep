import type { CinematicScene } from "@/components/CinematicBackground";

export const founderPortraits = {
  seated: "/photos/heritage-seated-original.webp",
  standing: "/photos/heritage-standing-original.webp",
  profile: "/photos/heritage-profile-original.webp",
  reflection: "/photos/founder-reflection.webp",
  heritageGold: "/photos/founder-heritage-gold.webp",
  personal: "/photos/founder-personal.webp",
  faith: "/photos/heritage-faith.png",
};

export const biographyPortraitScenes: CinematicScene[] = [
  { image: founderPortraits.standing, start: 0, end: 0.29 },
  { image: founderPortraits.seated, start: 0.33, end: 0.63 },
  { image: founderPortraits.profile, start: 0.67, end: 0.95 },
];
