// Paper-doll configs: each general is a combination of shared SVG parts
// (src/ui/art) plus her own colours. A new general is mostly a new entry here.

export type HairBack = 'shortTail' | 'longFlowing';
export type HairFront = 'sweptBangs' | 'centerPart';
export type EyeShape = 'round' | 'narrow';
export type BrowShape = 'soft' | 'strong';
export type OutfitStyle = 'armor' | 'robe';
export type Build = 'slim' | 'broad';
export type Accessory = 'headband' | 'hairpin' | 'bun' | 'earrings' | 'scar' | 'ageLines' | 'sideLocks';

export interface Appearance {
  skin: string;
  skinShade: string;
  build: Build;
  hair: { back: HairBack; front: HairFront; color: string; shade: string; highlight: string };
  eyes: { shape: EyeShape; color: string };
  brows: BrowShape;
  /** Lipstick / eyeliner accent, optional. */
  makeup?: string;
  outfit: { style: OutfitStyle; main: string; second: string; trim: string; inner: string };
  accessories: Accessory[];
  /** Colour used by accessories (headband, tassel, ...). */
  accent: string;
}

export const appearances: Partial<Record<string, Appearance>> = {
  xu_lan: {
    skin: '#e9c3a0',
    skinShade: '#c99b78',
    build: 'broad',
    hair: { back: 'shortTail', front: 'sweptBangs', color: '#3b2a22', shade: '#24170f', highlight: '#6e5544' },
    eyes: { shape: 'narrow', color: '#7a4a22' },
    brows: 'strong',
    outfit: { style: 'armor', main: '#c8892e', second: '#6b4a2b', trim: '#e8c26a', inner: '#7c2f22' },
    accessories: ['headband', 'scar', 'ageLines'],
    accent: '#b5542f',
  },
  fei_xiaolan: {
    skin: '#f8dfcc',
    skinShade: '#deb49b',
    build: 'slim',
    hair: { back: 'longFlowing', front: 'centerPart', color: '#1d1620', shade: '#0d0a10', highlight: '#4b3a56' },
    eyes: { shape: 'narrow', color: '#b3262e' },
    brows: 'soft',
    makeup: '#d9343f',
    outfit: { style: 'robe', main: '#b81e2c', second: '#7d1220', trim: '#e8c26a', inner: '#f4ead8' },
    accessories: ['bun', 'hairpin', 'earrings', 'sideLocks'],
    accent: '#e0323c',
  },
};
