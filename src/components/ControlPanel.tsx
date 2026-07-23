import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Sparkles, 
  Orbit, 
  Flower2, 
  Network, 
  Hourglass, 
  HeartPulse, 
  Palette, 
  Sliders, 
  Volume2, 
  Zap,
  Activity,
  Maximize2
} from 'lucide-react';
import { PhysicsConfig, Preset, SoundConfig, ColorMode } from '../types/particle';
import { PALETTES } from '../utils/palettes';
import { PRESETS } from '../data/presets';

interface ControlPanelProps {
  isOpen: boolean;
  onClose: () => void;
  config: PhysicsConfig;
  onChangeConfig: (newConfig: PhysicsConfig) => void;
  onSelectPreset: (preset: Preset) => void;
  soundConfig: SoundConfig;
  onChangeSoundConfig: (newSoundConfig: SoundConfig) => void;
  fps: number;
  activePresetId?: string;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  isOpen,
  onClose,
  config,
  onChangeConfig,
  onSelectPreset,
  soundConfig,
  onChangeSoundConfig,
  fps,
  activePresetId
}) => {
  const getPresetIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sparkles': return <Sparkles className="w-4 h-4" />;
      case 'Orbit': return <Orbit className="w-4 h-4" />;
      case 'Flower2': return <Flower2 className="w-4 h-4" />;
      case 'Network': return <Network className="w-4 h-4" />;
      case 'Hourglass': return <Hourglass className="w-4 h-4" />;
      case 'HeartPulse': return <HeartPulse className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  const colorModes: { id: ColorMode; label: string; desc: string }[] = [
    { id: 'palette', label: 'Color Palette', desc: 'Curated calming color themes' },
    { id: 'velocity', label: 'Velocity Heatmap', desc: 'Colors change with particle speed' },
    { id: 'distance', label: 'Mouse Glow', desc: 'Particles glow brighter near cursor' },
    { id: 'rainbow', label: 'Spectrum Cycle', desc: 'Continuous rainbow spectral shift' },
    { id: 'custom_hue', label: 'Custom Hue Slider', desc: 'Fine-tune exact color wavelength' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          className="fixed top-0 right-0 bottom-0 w-full sm:w-[420px] z-40 bg-slate-900/90 backdrop-blur-xl border-l border-slate-800 text-slate-100 flex flex-col shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-slate-800/80 bg-slate-950/40">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-100 tracking-wide">Zen Physics & Colors</h2>
                <p className="text-xs text-slate-400">Stress relief customization</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-800/80 text-teal-400 border border-slate-700">
                {fps} FPS
              </span>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar text-sm">
            {/* Presets Grid */}
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5 block">
                Zen Experience Presets
              </label>
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((p) => {
                  const isActive = activePresetId === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => onSelectPreset(p)}
                      className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all ${
                        isActive
                          ? 'bg-gradient-to-br from-teal-500/20 to-cyan-500/10 border-teal-500/50 text-slate-100 shadow-lg'
                          : 'bg-slate-950/40 border-slate-800/80 text-slate-300 hover:bg-slate-800/50 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className={isActive ? 'text-teal-400' : 'text-slate-400'}>
                          {getPresetIcon(p.iconName)}
                        </span>
                        <span className="text-xs font-medium">{p.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-tight line-clamp-2">
                        {p.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color Mode & Color Shift Section */}
            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800/60 pb-2">
                <Palette className="w-4 h-4 text-teal-400" />
                <h3 className="text-xs font-semibold uppercase text-slate-300 tracking-wider">
                  Color Dynamics
                </h3>
              </div>

              {/* Color Mode Selector */}
              <div>
                <label className="text-xs text-slate-400 mb-1.5 block">Color Mode</label>
                <div className="grid grid-cols-1 gap-1.5">
                  {colorModes.map((cm) => (
                    <button
                      key={cm.id}
                      onClick={() => onChangeConfig({ ...config, colorMode: cm.id })}
                      className={`flex items-center justify-between p-2 rounded-lg border text-left text-xs transition-colors ${
                        config.colorMode === cm.id
                          ? 'bg-teal-500/20 border-teal-500/50 text-teal-200'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span className="font-medium">{cm.label}</span>
                      <span className="text-[10px] text-slate-500">{cm.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Hue Slider */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Custom Hue Shift</span>
                  <span className="font-mono text-teal-400">{config.customHue}°</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={config.customHue}
                  onChange={(e) => onChangeConfig({ ...config, customHue: Number(e.target.value) })}
                  className="w-full accent-teal-400 cursor-pointer h-1.5 rounded-lg bg-slate-800"
                />
              </div>

              {/* Palettes */}
              <div>
                <label className="text-xs text-slate-400 mb-2 block">Theme Palette</label>
                <div className="grid grid-cols-2 gap-2">
                  {PALETTES.map((pal) => {
                    const isSel = config.paletteId === pal.id;
                    return (
                      <button
                        key={pal.id}
                        onClick={() => onChangeConfig({ ...config, paletteId: pal.id })}
                        className={`p-2 rounded-lg border flex items-center justify-between transition-all ${
                          isSel
                            ? 'bg-slate-800 border-teal-400 text-slate-100'
                            : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <span className="text-xs font-medium truncate">{pal.name}</span>
                        <div className="flex items-center -space-x-1">
                          {pal.colors.slice(0, 3).map((c, idx) => (
                            <div
                              key={idx}
                              className="w-3 h-3 rounded-full border border-slate-900"
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Glow & Connect Lines Switches */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 cursor-pointer">
                  <span className="text-xs text-slate-300">Aura Glow</span>
                  <input
                    type="checkbox"
                    checked={config.glowEffect}
                    onChange={(e) => onChangeConfig({ ...config, glowEffect: e.target.checked })}
                    className="accent-teal-400 w-4 h-4 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 cursor-pointer">
                  <span className="text-xs text-slate-300">Constellations</span>
                  <input
                    type="checkbox"
                    checked={config.connectLines}
                    onChange={(e) => onChangeConfig({ ...config, connectLines: e.target.checked })}
                    className="accent-teal-400 w-4 h-4 cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Physics Fine-Tuning */}
            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800/60 pb-2">
                <Activity className="w-4 h-4 text-teal-400" />
                <h3 className="text-xs font-semibold uppercase text-slate-300 tracking-wider">
                  Particle Simulation
                </h3>
              </div>

              {/* Particle Count */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Particle Count</span>
                  <span className="font-mono text-teal-400">{config.particleCount}</span>
                </div>
                <input
                  type="range"
                  min="300"
                  max="6000"
                  step="100"
                  value={config.particleCount}
                  onChange={(e) => onChangeConfig({ ...config, particleCount: Number(e.target.value) })}
                  className="w-full accent-teal-400 cursor-pointer h-1.5 rounded-lg bg-slate-800"
                />
              </div>

              {/* Force Radius */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Mouse Force Radius</span>
                  <span className="font-mono text-teal-400">{config.forceRadius}px</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="400"
                  value={config.forceRadius}
                  onChange={(e) => onChangeConfig({ ...config, forceRadius: Number(e.target.value) })}
                  className="w-full accent-teal-400 cursor-pointer h-1.5 rounded-lg bg-slate-800"
                />
              </div>

              {/* Trail Alpha / Motion Blur */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Motion Trail Persistence</span>
                  <span className="font-mono text-teal-400">
                    {Math.round((1 - config.trailAlpha) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.03"
                  max="0.5"
                  step="0.02"
                  value={config.trailAlpha}
                  onChange={(e) => onChangeConfig({ ...config, trailAlpha: Number(e.target.value) })}
                  className="w-full accent-teal-400 cursor-pointer h-1.5 rounded-lg bg-slate-800"
                />
              </div>

              {/* Viscosity / Friction */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Fluid Viscosity (Friction)</span>
                  <span className="font-mono text-teal-400">{config.friction}</span>
                </div>
                <input
                  type="range"
                  min="0.90"
                  max="0.995"
                  step="0.005"
                  value={config.friction}
                  onChange={(e) => onChangeConfig({ ...config, friction: Number(e.target.value) })}
                  className="w-full accent-teal-400 cursor-pointer h-1.5 rounded-lg bg-slate-800"
                />
              </div>

              {/* Gravity Y */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Gravity (Vertical)</span>
                  <span className="font-mono text-teal-400">{config.gravityY}</span>
                </div>
                <input
                  type="range"
                  min="-0.5"
                  max="0.8"
                  step="0.05"
                  value={config.gravityY}
                  onChange={(e) => onChangeConfig({ ...config, gravityY: Number(e.target.value) })}
                  className="w-full accent-teal-400 cursor-pointer h-1.5 rounded-lg bg-slate-800"
                />
              </div>

              {/* Edge Bounce vs Wrap */}
              <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 cursor-pointer">
                <span className="text-xs text-slate-300">Bounce on Canvas Boundaries</span>
                <input
                  type="checkbox"
                  checked={config.bounceEdges}
                  onChange={(e) => onChangeConfig({ ...config, bounceEdges: e.target.checked })}
                  className="accent-teal-400 w-4 h-4 cursor-pointer"
                />
              </label>
            </div>

            {/* Zen Soundscape Controls */}
            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800/60 pb-2">
                <Volume2 className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-semibold uppercase text-slate-300 tracking-wider">
                  Ambient Zen Soundscape
                </h3>
              </div>

              <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 cursor-pointer">
                <span className="text-xs text-slate-300 font-medium">Master Audio Engine</span>
                <input
                  type="checkbox"
                  checked={soundConfig.enabled}
                  onChange={(e) => onChangeSoundConfig({ ...soundConfig, enabled: e.target.checked })}
                  className="accent-cyan-400 w-4 h-4 cursor-pointer"
                />
              </label>

              {soundConfig.enabled && (
                <div className="space-y-3 pt-1">
                  <div>
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span>Volume</span>
                      <span className="font-mono text-cyan-400">
                        {Math.round(soundConfig.volume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="1.0"
                      step="0.05"
                      value={soundConfig.volume}
                      onChange={(e) => onChangeSoundConfig({ ...soundConfig, volume: Number(e.target.value) })}
                      className="w-full accent-cyan-400 cursor-pointer h-1.5 rounded-lg bg-slate-800"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-1.5">
                    <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900/40 border border-slate-800 cursor-pointer text-xs">
                      <span className="text-slate-300">Pentatonic Bowl Chimes</span>
                      <input
                        type="checkbox"
                        checked={soundConfig.chimesEnabled}
                        onChange={(e) => onChangeSoundConfig({ ...soundConfig, chimesEnabled: e.target.checked })}
                        className="accent-cyan-400 w-3.5 h-3.5 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900/40 border border-slate-800 cursor-pointer text-xs">
                      <span className="text-slate-300">432Hz Solfeggio Drone Pad</span>
                      <input
                        type="checkbox"
                        checked={soundConfig.droneEnabled}
                        onChange={(e) => onChangeSoundConfig({ ...soundConfig, droneEnabled: e.target.checked })}
                        className="accent-cyan-400 w-3.5 h-3.5 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900/40 border border-slate-800 cursor-pointer text-xs">
                      <span className="text-slate-300">Calming Rainfall Ambience</span>
                      <input
                        type="checkbox"
                        checked={soundConfig.rainEnabled}
                        onChange={(e) => onChangeSoundConfig({ ...soundConfig, rainEnabled: e.target.checked })}
                        className="accent-cyan-400 w-3.5 h-3.5 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
