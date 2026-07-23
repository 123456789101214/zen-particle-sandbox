import React from 'react';
import { 
  Magnet, 
  ShieldAlert, 
  Orbit, 
  PenTool, 
  CircleDot, 
  Zap, 
  Palette, 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  RotateCcw, 
  Camera, 
  HeartPulse, 
  SlidersHorizontal,
  Sparkles
} from 'lucide-react';
import { ColorMode, InteractionTool, SoundConfig } from '../types/particle';
import { PALETTES } from '../utils/palettes';

interface QuickToolbarProps {
  currentTool: InteractionTool;
  onSelectTool: (tool: InteractionTool) => void;
  activePaletteId: string;
  onSelectPalette: (paletteId: string) => void;
  colorMode: ColorMode;
  onChangeColorMode: (mode: ColorMode) => void;
  soundConfig: SoundConfig;
  onToggleSound: () => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onClear: () => void;
  onTriggerShockwave: () => void;
  onTakeScreenshot: () => void;
  breathMode: boolean;
  onToggleBreathMode: () => void;
  isControlsOpen: boolean;
  onToggleControls: () => void;
}

export const QuickToolbar: React.FC<QuickToolbarProps> = ({
  currentTool,
  onSelectTool,
  activePaletteId,
  onSelectPalette,
  colorMode,
  onChangeColorMode,
  soundConfig,
  onToggleSound,
  isPlaying,
  onTogglePlay,
  onClear,
  onTriggerShockwave,
  onTakeScreenshot,
  breathMode,
  onToggleBreathMode,
  isControlsOpen,
  onToggleControls
}) => {
  const tools: { id: InteractionTool; name: string; icon: React.ReactNode }[] = [
    { id: 'attract', name: 'Gravity Attract', icon: <Magnet className="w-4 h-4" /> },
    { id: 'repel', name: 'Repel Shield', icon: <ShieldAlert className="w-4 h-4" /> },
    { id: 'vortex', name: 'Vortex Swirl', icon: <Orbit className="w-4 h-4" /> },
    { id: 'spawn', name: 'Stardust Paint', icon: <PenTool className="w-4 h-4" /> },
    { id: 'blackhole', name: 'Black Hole', icon: <CircleDot className="w-4 h-4" /> },
  ];

  const colorModes: { id: ColorMode; name: string }[] = [
    { id: 'palette', name: 'Palette' },
    { id: 'velocity', name: 'Velocity Heat' },
    { id: 'rainbow', name: 'Spectrum Cycle' },
    { id: 'distance', name: 'Mouse Glow' },
    { id: 'custom_hue', name: 'Hue Shift' },
  ];

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center justify-center gap-2 p-2 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-800/80 shadow-2xl text-slate-200 transition-all">
      {/* Tool Selector */}
      <div className="flex items-center gap-1 p-1 bg-slate-950/60 rounded-xl border border-slate-800/60">
        {tools.map((t) => {
          const isActive = currentTool === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onSelectTool(t.id)}
              title={t.name}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 shadow-md font-semibold scale-105'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              {t.icon}
              <span className="hidden md:inline">{t.name}</span>
            </button>
          );
        })}
      </div>

      <div className="h-5 w-[1px] bg-slate-800 mx-0.5 hidden sm:block" />

      {/* Color Mode Quick Switch */}
      <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800/60">
        <Palette className="w-4 h-4 text-teal-400 ml-1.5" />
        <select
          value={colorMode}
          onChange={(e) => onChangeColorMode(e.target.value as ColorMode)}
          className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer pr-1 py-1 font-medium"
        >
          {colorModes.map((m) => (
            <option key={m.id} value={m.id} className="bg-slate-900 text-slate-200">
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {/* Palette Swatches */}
      {colorMode === 'palette' && (
        <div className="hidden lg:flex items-center gap-1.5 px-1.5">
          {PALETTES.map((p) => {
            const isSel = activePaletteId === p.id;
            return (
              <button
                key={p.id}
                onClick={() => onSelectPalette(p.id)}
                title={p.name}
                className={`w-6 h-6 rounded-full overflow-hidden p-0.5 transition-transform ${
                  isSel ? 'ring-2 ring-teal-400 scale-110' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <div
                  className="w-full h-full rounded-full"
                  style={{
                    background: `linear-gradient(135deg, ${p.colors[0]}, ${p.colors[1] || p.colors[0]})`,
                  }}
                />
              </button>
            );
          })}
        </div>
      )}

      <div className="h-5 w-[1px] bg-slate-800 mx-0.5 hidden sm:block" />

      {/* Action Buttons */}
      <div className="flex items-center gap-1">
        {/* Shockwave Burst */}
        <button
          onClick={onTriggerShockwave}
          title="Emit Shockwave Ring"
          className="p-2 rounded-xl text-slate-300 hover:text-amber-300 hover:bg-slate-800/60 transition-colors"
        >
          <Zap className="w-4 h-4" />
        </button>

        {/* Breath Meditation */}
        <button
          onClick={onToggleBreathMode}
          title="Toggle Breath Meditation Rhythm"
          className={`p-2 rounded-xl transition-colors ${
            breathMode ? 'text-teal-300 bg-teal-500/20 ring-1 ring-teal-400/50' : 'text-slate-400 hover:text-teal-300 hover:bg-slate-800/60'
          }`}
        >
          <HeartPulse className="w-4 h-4" />
        </button>

        {/* Audio Toggle */}
        <button
          onClick={onToggleSound}
          title={soundConfig.enabled ? 'Mute Zen Soundscape' : 'Enable Zen Soundscape'}
          className={`p-2 rounded-xl transition-colors ${
            soundConfig.enabled ? 'text-cyan-400 bg-cyan-500/10' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          {soundConfig.enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Play/Pause */}
        <button
          onClick={onTogglePlay}
          title={isPlaying ? 'Pause Simulation' : 'Resume Simulation'}
          className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>

        {/* Reset / Clear */}
        <button
          onClick={onClear}
          title="Clear Particle Canvas"
          className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800/60 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Screenshot */}
        <button
          onClick={onTakeScreenshot}
          title="Save High-Res Artwork PNG"
          className="p-2 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-slate-800/60 transition-colors"
        >
          <Camera className="w-4 h-4" />
        </button>

        {/* Custom Controls Sidebar Toggle */}
        <button
          onClick={onToggleControls}
          title="Toggle Physics & Tuning Sidebar"
          className={`p-2 rounded-xl transition-colors ${
            isControlsOpen ? 'bg-teal-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
