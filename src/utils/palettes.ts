import { ColorPalette } from '../types/particle';

export const PALETTES: ColorPalette[] = [
  {
    id: 'aurora',
    name: 'Aurora Borealis',
    colors: ['#00f2fe', '#4facfe', '#0000fe', '#00ffcc', '#7f00ff'],
    bgGrad: 'from-slate-950 via-teal-950/40 to-slate-950',
  },
  {
    id: 'sakura',
    name: 'Sakura Blossom',
    colors: ['#ff9a9e', '#fecfef', '#feada6', '#f5efef', '#ff758c'],
    bgGrad: 'from-slate-950 via-rose-950/30 to-slate-950',
  },
  {
    id: 'ocean',
    name: 'Deep Ocean',
    colors: ['#2af598', '#009efd', '#001e6c', '#05d5ff', '#121b40'],
    bgGrad: 'from-slate-950 via-blue-950/40 to-slate-950',
  },
  {
    id: 'zen-gold',
    name: 'Zen Sunburst',
    colors: ['#ffe259', '#ffa751', '#f8d228', '#ffd700', '#ff9900'],
    bgGrad: 'from-slate-950 via-amber-950/30 to-slate-950',
  },
  {
    id: 'cyberpunk',
    name: 'Neon Cyber',
    colors: ['#f806cc', '#a91079', '#570a57', '#2e0249', '#00f2fe'],
    bgGrad: 'from-slate-950 via-purple-950/40 to-slate-950',
  },
  {
    id: 'moonlight',
    name: 'Pearl Moonlight',
    colors: ['#e0c3fc', '#8ec5fc', '#f5f7fa', '#c3cfe2', '#ffffff'],
    bgGrad: 'from-slate-950 via-indigo-950/30 to-slate-950',
  },
  {
    id: 'emerald',
    name: 'Bamboo Forest',
    colors: ['#11998e', '#38ef7d', '#00b4db', '#808000', '#a8ff78'],
    bgGrad: 'from-slate-950 via-emerald-950/30 to-slate-950',
  }
];

export function getPaletteById(id: string): ColorPalette {
  return PALETTES.find((p) => p.id === id) || PALETTES[0];
}

// Convert HSL values to CSS string
export function hslToCss(h: number, s: number, l: number, a: number = 1): string {
  return `hsla(${Math.round(h % 360)}, ${Math.round(s)}%, ${Math.round(l)}%, ${a})`;
}

// Helper to calculate color dynamically depending on mode
export function getParticleColor(
  mode: string,
  palette: ColorPalette,
  customHue: number,
  speed: number,
  maxSpeed: number,
  distToMouse: number,
  forceRadius: number,
  xPercent: number,
  yPercent: number,
  hueOffset: number
): string {
  if (mode === 'rainbow') {
    const h = (hueOffset + xPercent * 180 + yPercent * 180) % 360;
    return hslToCss(h, 85, 60);
  }

  if (mode === 'velocity') {
    const normSpeed = Math.min(speed / (maxSpeed || 10), 1);
    // Cool blue/green for slow, bright warm pink/amber for fast
    const h = (240 - normSpeed * 240 + hueOffset) % 360;
    const l = 50 + normSpeed * 25;
    return hslToCss(h, 90, l);
  }

  if (mode === 'distance') {
    const normDist = Math.min(distToMouse / (forceRadius * 2 || 200), 1);
    const h = (customHue + (1 - normDist) * 120) % 360;
    const l = 75 - normDist * 30;
    return hslToCss(h, 90, l);
  }

  if (mode === 'custom_hue') {
    const h = (customHue + (xPercent * 60)) % 360;
    return hslToCss(h, 80, 60);
  }

  // Default palette colors
  const colors = palette.colors;
  const index = Math.floor(Math.abs(xPercent * colors.length + yPercent) % colors.length);
  return colors[index] || colors[0];
}
