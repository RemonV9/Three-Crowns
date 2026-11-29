// Paper-doll configs: each general is a combination of shared SVG parts
// (src/ui/art) plus her own colours. A new general is mostly a new entry here.

export type HairBack = 'crop' | 'shortTail' | 'highTail' | 'twinTails' | 'braid' | 'bob' | 'longFlowing';
export type HairFront = 'sweptBangs' | 'centerPart' | 'slicked' | 'shaggy' | 'bluntBangs' | 'spiky';
export type EyeShape = 'round' | 'narrow' | 'sleepy';
export type BrowShape = 'soft' | 'strong';
export type FaceShape = 'oval' | 'round';
export type OutfitStyle = 'armor' | 'robe';
export type Build = 'petite' | 'slim' | 'broad' | 'tall';
export type Accessory =
  | 'headband'
  | 'hairpin'
  | 'bun'
  | 'earrings'
  | 'scar'
  | 'ageLines'
  | 'sideLocks'
  | 'officialCap'
  | 'featherCollar'
  | 'freckles'
  | 'scarf'
  | 'plumBlossom';

export interface Appearance {
  skin: string;
  skinShade: string;
  build: Build;
  face?: FaceShape;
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
  qian_morong: {
    skin: '#f1d6c0',
    skinShade: '#cfae96',
    build: 'tall',
    hair: { back: 'crop', front: 'slicked', color: '#55555c', shade: '#2e2e34', highlight: '#c3c7cf' },
    eyes: { shape: 'narrow', color: '#4f7396' },
    brows: 'strong',
    outfit: { style: 'robe', main: '#2b3a55', second: '#161e30', trim: '#cfe3f2', inner: '#dfe7ee' },
    accessories: ['officialCap', 'ageLines'],
    accent: '#2b3a55',
  },
  tie_wuya: {
    skin: '#e6c3a6',
    skinShade: '#c39c80',
    build: 'slim',
    hair: { back: 'crop', front: 'shaggy', color: '#15161d', shade: '#07080c', highlight: '#3f5288' },
    eyes: { shape: 'narrow', color: '#3b6fd6' },
    brows: 'strong',
    outfit: { style: 'armor', main: '#2a3a7a', second: '#151a33', trim: '#7fa6d8', inner: '#0d0f1a' },
    accessories: ['featherCollar'],
    accent: '#3b49c9',
  },
  bai_lingzhu: {
    skin: '#f6d8c0',
    skinShade: '#dcb498',
    build: 'petite',
    hair: { back: 'twinTails', front: 'bluntBangs', color: '#7a4424', shade: '#4d2a16', highlight: '#b5764c' },
    eyes: { shape: 'round', color: '#2f8a5a' },
    brows: 'soft',
    outfit: { style: 'robe', main: '#3fb68b', second: '#1f6e52', trim: '#e8c26a', inner: '#f4ead8' },
    accessories: ['freckles'],
    accent: '#e0a03a',
  },
  ning_yanbo: {
    skin: '#d6a27c',
    skinShade: '#b07e5a',
    build: 'tall',
    hair: { back: 'highTail', front: 'sweptBangs', color: '#2a1c14', shade: '#140d09', highlight: '#5e4434' },
    eyes: { shape: 'round', color: '#2b7fd0' },
    brows: 'strong',
    outfit: { style: 'armor', main: '#1e3f8f', second: '#0f1f4a', trim: '#e8c26a', inner: '#cfe3f2' },
    accessories: ['earrings'],
    accent: '#9fd8ff',
  },
  meng_qiao: {
    skin: '#f3d2b5',
    skinShade: '#d6ae90',
    build: 'broad',
    face: 'round',
    hair: { back: 'bob', front: 'bluntBangs', color: '#3a2418', shade: '#1f130c', highlight: '#6e4a34' },
    eyes: { shape: 'round', color: '#7a5222' },
    brows: 'soft',
    outfit: { style: 'robe', main: '#6a3d7a', second: '#3d2048', trim: '#e8c26a', inner: '#f4ead8' },
    accessories: ['hairpin', 'earrings'],
    accent: '#e8c26a',
  },
  rong_anyi: {
    skin: '#ecc9a8',
    skinShade: '#c9a283',
    build: 'broad',
    hair: { back: 'braid', front: 'centerPart', color: '#2b1d1a', shade: '#160e0c', highlight: '#5a4038' },
    eyes: { shape: 'round', color: '#3f6b4a' },
    brows: 'soft',
    outfit: { style: 'armor', main: '#3a8a5c', second: '#6b4a2b', trim: '#e8c26a', inner: '#f4ead8' },
    accessories: ['plumBlossom'],
    accent: '#f2a3b8',
  },
  shen_tiehua: {
    skin: '#d9a27f',
    skinShade: '#b47e5d',
    build: 'broad',
    hair: { back: 'crop', front: 'spiky', color: '#5a1e14', shade: '#30100a', highlight: '#9a3a26' },
    eyes: { shape: 'round', color: '#c0392b' },
    brows: 'strong',
    outfit: { style: 'armor', main: '#b8322a', second: '#2a1414', trim: '#e8a03a', inner: '#1a0d0d' },
    accessories: ['scarf'],
    accent: '#e0323c',
  },
  wen_qingyu: {
    skin: '#efd6c0',
    skinShade: '#cdb09a',
    build: 'slim',
    hair: { back: 'longFlowing', front: 'slicked', color: '#ebe7df', shade: '#b4ada1', highlight: '#ffffff' },
    eyes: { shape: 'sleepy', color: '#7a6644' },
    brows: 'soft',
    outfit: { style: 'robe', main: '#c9b48a', second: '#6b5a3a', trim: '#e8c26a', inner: '#f4ead8' },
    accessories: ['bun', 'hairpin', 'ageLines'],
    accent: '#f4f1ea',
  },
};
