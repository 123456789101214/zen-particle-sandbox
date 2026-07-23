import React from 'react';
import { Sparkles, Info, HelpCircle } from 'lucide-react';
import { InteractionTool } from '../types/particle';

interface ZenHeaderProps {
  currentTool: InteractionTool;
  activePresetName?: string;
  particleCount: number;
}

export const ZenHeader: React.FC<ZenHeaderProps> = ({
  currentTool,
  activePresetName,
  particleCount
}) => {
  const getToolHint = (tool: InteractionTool) => {
    switch (tool) {
      case 'attract': return 'Move or hold cursor to attract particles into a magnetic cluster';
      case 'repel': return 'Move cursor to push stardust away with an energy shield';
      case 'vortex': return 'Hover to create a spinning cosmic spiral vortex';
      case 'spawn': return 'Click and drag to stream glowing particle trails';
      case 'blackhole': return 'Pull stardust into an intense gravitational singularity';
      default: return 'Interact with canvas to flow stardust';
    }
  };

  return (
    <div className="absolute top-4 left-6 z-20 hidden md:flex flex-col gap-1 pointer-events-none">
      <div className="flex items-center gap-2">
        <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-300 border border-teal-500/20 backdrop-blur-md">
          <Sparkles className="w-4 h-4" />
        </div>
        <h1 className="text-base font-semibold tracking-wider text-slate-100 drop-shadow-md">
          Zen Particle Sandbox
        </h1>
        {activePresetName && (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-900/80 border border-slate-700/80 text-teal-300 backdrop-blur-md">
            {activePresetName}
          </span>
        )}
      </div>

      <div className="flex items-center gap-3 text-xs text-slate-400 font-sans tracking-wide">
        <span className="flex items-center gap-1.5 bg-slate-900/60 backdrop-blur-md px-2.5 py-1 rounded-md border border-slate-800/60">
          <Info className="w-3.5 h-3.5 text-teal-400" />
          {getToolHint(currentTool)}
        </span>
        <span className="font-mono text-[11px] text-slate-500 bg-slate-900/40 px-2 py-1 rounded border border-slate-800/40">
          {particleCount.toLocaleString()} particles
        </span>
      </div>
    </div>
  );
};
