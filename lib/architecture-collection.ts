/** EJ-PLATFORM-005 editorial photography source candidates. All are sourced from
 * identifiable free-use Pexels pages. Verify third-party property rights and
 * inspect each image in the actual preview before public promotion.
 * License: https://www.pexels.com/license/ */
export const architectureImages = {
  hero: { id: 3038740, photographer: "Vlado Paunovic", source: "https://www.pexels.com/photo/3038740/", alt: "Geometric facade and dramatic shadows", fallback: "/media/purpose-architecture-desktop.webp" },
  light: { id: 27566337, photographer: "Khadijah Karaca", source: "https://www.pexels.com/photo/27566337/", alt: "Sunlit architectural passage", fallback: "/media/creation.webp" },
  geometry: { id: 35489933, photographer: "Michael", source: "https://www.pexels.com/photo/35489933/", alt: "Geometric glass and graphite facade", fallback: "/media/focus.webp" },
  monument: { id: 28993989, photographer: "Jean-Daniel Francoeur", source: "https://www.pexels.com/photo/28993989/", alt: "Monumental concrete architectural space", fallback: "/media/purpose.webp" },
  heritage: { id: 33466825, photographer: "Reinis Bruzitis", source: "https://www.pexels.com/photo/33466825/", alt: "Tactile brick and concrete exterior", fallback: "/media/contemplation.webp" },
  institution: { id: 11312129, photographer: "Nenyasha Manzvera", source: "https://www.pexels.com/photo/11312129/", alt: "Modern institutional concrete facade", fallback: "/media/enterprise.webp" },
  structure: { id: 18006824, photographer: "Sueda Dilli", source: "https://www.pexels.com/photo/18006824/", alt: "Concrete and steel structural columns", fallback: "/media/enterprise.webp" },
  enterprise: { id: 35534778, photographer: "Marcelo Rodrigo", source: "https://www.pexels.com/photo/35534778/", alt: "Contemporary commercial glass facade", fallback: "/media/enterprise.webp" },
  precision: { id: 34954239, photographer: "Daven Hsu", source: "https://www.pexels.com/photo/34954239/", alt: "Engineered glass and steel grid", fallback: "/media/creation.webp" },
  systems: { id: 31636027, photographer: "Man Lau", source: "https://www.pexels.com/photo/31636027/", alt: "Layered geometric concrete interior", fallback: "/media/creation.webp" },
  perspective: { id: 1261415, photographer: "Javier Gonzalez", source: "https://www.pexels.com/photo/1261415/", alt: "Receding concrete arches", fallback: "/media/focus.webp" },
  knowledge: { id: 18587779, photographer: "Marcus Lenk", source: "https://www.pexels.com/photo/18587779/", alt: "Modern library interior with natural light", fallback: "/media/library.webp" },
  contemplation: { id: 36248805, photographer: "Yulia Shapereva", source: "https://www.pexels.com/photo/36248805/", alt: "Curved minimalist concrete study", fallback: "/media/contemplation.webp" },
  horizon: { id: 30267851, photographer: "Jan van der Wolf", source: "https://www.pexels.com/photo/30267851/", alt: "Architectural sunlight and repeating geometry", fallback: "/media/understanding.webp" },
  collaboration: { id: 10301540, photographer: "Tugba Ayata Yeni", source: "https://www.pexels.com/photo/10301540/", alt: "Light-filled glass-roofed modern interior", fallback: "/media/understanding.webp" },
  signature: { id: 34658645, photographer: "Simeon Galabov", source: "https://www.pexels.com/photo/34658645/", alt: "Dark minimalist sculptural structure", fallback: "/media/purpose-secondary.webp" },
} as const;
export type ArchitectureKey = keyof typeof architectureImages;
export function architectureSrc(key: ArchitectureKey, width = 1440) {
  const id = architectureImages[key].id;
  const slug: Partial<Record<ArchitectureKey, string>> = {
  "light": "free-photo-of-a-long-hallway-with-sunlight-coming-through-the-windows",
  "geometry": "free-photo-of-modern-geometric-glass-building-facade",
  "monument": "free-photo-of-modern-concrete-architectural-space-with-minimalist-design",
  "heritage": "free-photo-of-minimalist-architectural-brick-and-concrete-building",
  "structure": "free-photo-of-a-modern-concrete-construction-in-city",
  "enterprise": "free-photo-of-modern-glass-facade-of-office-building",
  "precision": "free-photo-of-modern-glass-and-steel-architecture-facade",
  "systems": "free-photo-of-modern-interior-architecture-with-concrete-design",
  "knowledge": "free-photo-of-modern-library-interior",
  "contemplation": "free-photo-of-minimalist-concrete-architectural-interior",
  "horizon": "free-photo-of-minimalist-architectural-detail-in-sunlight",
  "signature": "free-photo-of-minimalist-concrete-structure-in-clean-design"
};
  const tail = slug[key] ? `/${slug[key]}` : "";
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}${tail}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${width}`;
}
