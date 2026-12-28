import type { CinematicScene } from "@/components/CinematicBackground";

export const founderPortraits = {
  seated: "/photos/heritage-seated.png",
  standing: "/photos/heritage-standing.png",
  faith: "/photos/heritage-faith.png",
};

export const homePortraitScenes: CinematicScene[] = [
  { image: founderPortraits.seated, start: 0.31, end: 0.45 },
  { image: founderPortraits.standing, start: 0.69, end: 0.83 },
];

export const biographyPortraitScenes: CinematicScene[] = [
  { image: founderPortraits.standing, start: 0, end: 0.29 },
  { image: founderPortraits.seated, start: 0.33, end: 0.63 },
  { image: founderPortraits.faith, start: 0.67, end: 0.95 },
];
