import React, { useState, useEffect, useCallback } from 'react';
import { ParticleCanvas } from './components/ParticleCanvas';
import { QuickToolbar } from './components/QuickToolbar';
import { ControlPanel } from './components/ControlPanel';
import { ZenHeader } from './components/ZenHeader';
import { ColorMode, InteractionTool, PhysicsConfig, Preset, SoundConfig } from './types/particle';
import { PRESETS } from './data/presets';
import { zenAudio } from './utils/audio';

export default function App() {
  // State
  const [activePreset, setActivePreset] = useState<Preset>(PRESETS[0]);
  
  const [config, setConfig] = useState<PhysicsConfig>({
    particleCount: PRESETS[0].config.particleCount || 2500,
    gravityX: PRESETS[0].config.gravityX || 0,
    gravityY: PRESETS[0].config.gravityY || 0,
    friction: PRESETS[0].config.friction || 0.985,
    maxSpeed: PRESETS[0].config.maxSpeed || 8,
    trailAlpha: PRESETS[0].config.trailAlpha || 0.15,
    particleSize: PRESETS[0].config.particleSize || 2.2,
    forceRadius: PRESETS[0].config.forceRadius || 180,
    forceStrength: PRESETS[0].config.forceStrength || 1.2,
    colorMode: PRESETS[0].config.colorMode || 'palette',
    paletteId: PRESETS[0].config.paletteId || 'aurora',
    customHue: 180,
    connectLines: PRESETS[0].config.connectLines || false,
    maxConnectDistance: PRESETS[0].config.maxConnectDistance || 80,
    glowEffect: PRESETS[0].config.glowEffect || true,
    bounceEdges: PRESETS[0].config.bounceEdges || false,
    turbulence: PRESETS[0].config.turbulence || 0.2,
    breathMode: PRESETS[0].config.breathMode || false
  });

  const [currentTool, setCurrentTool] = useState<InteractionTool>(PRESETS[0].tool || 'attract');

  const [soundConfig, setSoundConfig] = useState<SoundConfig>({
    enabled: true,
    volume: 0.4,
    chimesEnabled: true,
    droneEnabled: true,
    rainEnabled: false
  });

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [fps, setFps] = useState<number>(60);
  const [shockwaveTrigger, setShockwaveTrigger] = useState<number>(0);
  const [isControlsOpen, setIsControlsOpen] = useState<boolean>(false);

  // Update Audio Engine when SoundConfig updates
  useEffect(() => {
    zenAudio.updateConfig(soundConfig);
  }, [soundConfig]);

  // Handle Preset Selection
  const handleSelectPreset = (preset: Preset) => {
    setActivePreset(preset);
    if (preset.tool) {
      setCurrentTool(preset.tool);
    }
    setConfig((prev) => ({
      ...prev,
      ...preset.config
    }));
  };

  // Sound Toggle
  const handleToggleSound = () => {
    setSoundConfig((prev) => {
      const nextEnabled = !prev.enabled;
      if (nextEnabled) {
        zenAudio.init();
      }
      return { ...prev, enabled: nextEnabled };
    });
  };

  // Shockwave Trigger
  const handleTriggerShockwave = useCallback(() => {
    setShockwaveTrigger((prev) => prev + 1);
  }, []);

  // Clear Canvas
  const handleClear = () => {
    setConfig((prev) => ({
      ...prev,
      particleCount: 0
    }));
    setTimeout(() => {
      setConfig((prev) => ({
        ...prev,
        particleCount: activePreset.config.particleCount || 2500
      }));
    }, 50);
  };

  // Screenshot / PNG Export
  const handleTakeScreenshot = () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `zen-particle-artwork-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  };

  // Keyboard Shortcuts for stress-free interaction
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case ' ':
          e.preventDefault();
          setIsPlaying((prev) => !prev);
          break;
        case 'c':
          handleClear();
          break;
        case 's':
          handleTriggerShockwave();
          break;
        case 'm':
          handleToggleSound();
          break;
        case 'b':
          setConfig((prev) => ({ ...prev, breathMode: !prev.breathMode }));
          break;
        case '1':
          setCurrentTool('attract');
          break;
        case '2':
          setCurrentTool('repel');
          break;
        case '3':
          setCurrentTool('vortex');
          break;
        case '4':
          setCurrentTool('spawn');
          break;
        case '5':
          setCurrentTool('blackhole');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleTriggerShockwave]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans select-none">
      {/* Zen Branding Header */}
      <ZenHeader
        currentTool={currentTool}
        activePresetName={activePreset.name}
        particleCount={config.particleCount}
      />

      {/* Floating Top Quick Toolbar */}
      <QuickToolbar
        currentTool={currentTool}
        onSelectTool={setCurrentTool}
        activePaletteId={config.paletteId}
        onSelectPalette={(paletteId) => setConfig((prev) => ({ ...prev, paletteId, colorMode: 'palette' }))}
        colorMode={config.colorMode}
        onChangeColorMode={(colorMode: ColorMode) => setConfig((prev) => ({ ...prev, colorMode }))}
        soundConfig={soundConfig}
        onToggleSound={handleToggleSound}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((prev) => !prev)}
        onClear={handleClear}
        onTriggerShockwave={handleTriggerShockwave}
        onTakeScreenshot={handleTakeScreenshot}
        breathMode={config.breathMode}
        onToggleBreathMode={() => setConfig((prev) => ({ ...prev, breathMode: !prev.breathMode }))}
        isControlsOpen={isControlsOpen}
        onToggleControls={() => setIsControlsOpen((prev) => !prev)}
      />

      {/* HTML5 Canvas Physics Renderer */}
      <ParticleCanvas
        config={config}
        currentTool={currentTool}
        isPlaying={isPlaying}
        onFpsUpdate={setFps}
        shockwaveTrigger={shockwaveTrigger}
        onCanvasClick={() => {
          if (soundConfig.enabled && soundConfig.chimesEnabled) {
            zenAudio.playChime(0.3);
          }
        }}
      />

      {/* Side Tuning & Presets Panel */}
      <ControlPanel
        isOpen={isControlsOpen}
        onClose={() => setIsControlsOpen(false)}
        config={config}
        onChangeConfig={setConfig}
        onSelectPreset={handleSelectPreset}
        soundConfig={soundConfig}
        onChangeSoundConfig={setSoundConfig}
        fps={fps}
        activePresetId={activePreset.id}
      />

      {/* Bottom Subtle Hint Bar for Mobile & Desktop */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 text-[11px] text-slate-500 font-sans tracking-wider pointer-events-none bg-slate-950/60 backdrop-blur-md px-3 py-1 rounded-full border border-slate-800/40">
        Tap or drag cursor to manipulate particle flows • Press <span className="text-teal-400 font-mono">Space</span> to pause, <span className="text-teal-400 font-mono">S</span> for shockwave
      </div>
    </div>
  );
}
