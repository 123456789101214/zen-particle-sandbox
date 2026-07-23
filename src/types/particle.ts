export type InteractionTool = 
  | 'attract' 
  | 'repel' 
  | 'vortex' 
  | 'spawn' 
  | 'blackhole' 
  | 'shockwave';

export type ColorMode = 
  | 'palette' 
  | 'velocity' 
  | 'distance' 
  | 'rainbow' 
  | 'age' 
  | 'custom_hue';

export interface ColorPalette {
  id: string;
  name: string;
  colors: string[]; // Hex or HSL strings
  bgGrad: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseRadius: number;
  color: string;
  hue: number;
  life: number;
  maxLife: number;
  mass: number;
  friction: number;
  spinAngle?: number;
}

export interface PhysicsConfig {
  particleCount: number;
  gravityX: number;
  gravityY: number;
  friction: number; // 0.90 to 0.995
  maxSpeed: number;
  trailAlpha: number; // 0.05 to 1.0 (controls motion trail length)
  particleSize: number;
  forceRadius: number;
  forceStrength: number;
  colorMode: ColorMode;
  paletteId: string;
  customHue: number;
  connectLines: boolean;
  maxConnectDistance: number;
  glowEffect: boolean;
  bounceEdges: boolean;
  turbulence: number;
  breathMode: boolean;
}

export interface SoundConfig {
  enabled: boolean;
  volume: number;
  chimesEnabled: boolean;
  droneEnabled: boolean;
  rainEnabled: boolean;
}

export interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
  color: string;
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  iconName: string;
  config: Partial<PhysicsConfig>;
  tool?: InteractionTool;
}
