import React, { useEffect, useRef, useState, useCallback } from 'react';
import { InteractionTool, Particle, PhysicsConfig, Shockwave } from '../types/particle';
import { getPaletteById, getParticleColor, hslToCss } from '../utils/palettes';
import { zenAudio } from '../utils/audio';

interface ParticleCanvasProps {
  config: PhysicsConfig;
  currentTool: InteractionTool;
  isPlaying: boolean;
  onFpsUpdate?: (fps: number) => void;
  onParticleCountChange?: (count: number) => void;
  shockwaveTrigger?: number; // increments to trigger a shockwave from center
  onCanvasClick?: () => void;
}

export const ParticleCanvas: React.FC<ParticleCanvasProps> = ({
  config,
  currentTool,
  isPlaying,
  onFpsUpdate,
  shockwaveTrigger,
  onCanvasClick
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  
  const mouseRef = useRef({
    x: -1000,
    y: -1000,
    prevX: -1000,
    prevY: -1000,
    vx: 0,
    vy: 0,
    isDown: false,
    isHovering: false
  });

  const animFrameId = useRef<number | null>(null);
  const hueOffsetRef = useRef<number>(0);
  const breathPhaseRef = useRef<number>(0); // 0 to 2PI
  const [breathText, setBreathText] = useState<string>('Inhale...');

  // Track FPS
  const lastTimeRef = useRef<number>(performance.now());
  const frameCountRef = useRef<number>(0);

  // Initialize particles
  const initParticles = useCallback((count: number, width: number, height: number) => {
    const newParticles: Particle[] = [];
    const palette = getPaletteById(config.paletteId);

    for (let i = 0; i < count; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = Math.random() * config.particleSize + 1.0;
      const speed = (Math.random() - 0.5) * 2;

      const p: Particle = {
        x,
        y,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
        radius,
        baseRadius: radius,
        color: palette.colors[i % palette.colors.length],
        hue: Math.random() * 360,
        life: Math.random(),
        maxLife: 1,
        mass: radius * 0.5,
        friction: config.friction
      };

      newParticles.push(p);
    }

    particlesRef.current = newParticles;
  }, [config.paletteId, config.particleSize, config.friction]);

  // Handle Shockwave Creation
  const createShockwave = useCallback((x: number, y: number) => {
    const palette = getPaletteById(config.paletteId);
    shockwavesRef.current.push({
      x,
      y,
      radius: 5,
      maxRadius: config.forceRadius * 1.8,
      strength: config.forceStrength * 3.5,
      color: palette.colors[Math.floor(Math.random() * palette.colors.length)]
    });

    zenAudio.playBurstSound();
  }, [config.forceRadius, config.forceStrength, config.paletteId]);

  // Effect when shockwave trigger prop updates
  useEffect(() => {
    if (shockwaveTrigger && shockwaveTrigger > 0 && canvasRef.current) {
      const width = canvasRef.current.width;
      const height = canvasRef.current.height;
      const x = mouseRef.current.isHovering ? mouseRef.current.x : width / 2;
      const y = mouseRef.current.isHovering ? mouseRef.current.y : height / 2;
      createShockwave(x, y);
    }
  }, [shockwaveTrigger, createShockwave]);

  // Re-init when count or dimensions change significantly
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.width;
    const height = canvas.height;

    const currentCount = particlesRef.current.length;
    const targetCount = config.particleCount;

    if (currentCount === 0 || Math.abs(currentCount - targetCount) > 100) {
      initParticles(targetCount, width, height);
    } else if (currentCount < targetCount) {
      // Add missing
      const palette = getPaletteById(config.paletteId);
      for (let i = currentCount; i < targetCount; i++) {
        particlesRef.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          radius: Math.random() * config.particleSize + 1.0,
          baseRadius: Math.random() * config.particleSize + 1.0,
          color: palette.colors[i % palette.colors.length],
          hue: Math.random() * 360,
          life: Math.random(),
          maxLife: 1,
          mass: 1,
          friction: config.friction
        });
      }
    } else if (currentCount > targetCount) {
      particlesRef.current = particlesRef.current.slice(0, targetCount);
    }
  }, [config.particleCount, config.paletteId, config.particleSize, config.friction, initParticles]);

  // Canvas resize listener
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const width = parent.clientWidth;
      const height = parent.clientHeight;

      // Handle retina displays smoothly
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
      }

      if (particlesRef.current.length === 0) {
        initParticles(config.particleCount, width, height);
      }
    };

    const resizeObserver = new ResizeObserver(() => resizeCanvas());
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    resizeCanvas();

    return () => {
      resizeObserver.disconnect();
    };
  }, [config.particleCount, initParticles]);

  // Main Physics & Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastFrame = performance.now();

    const render = (now: number) => {
      animFrameId.current = requestAnimationFrame(render);

      const delta = Math.min((now - lastFrame) / 1000, 0.1);
      lastFrame = now;

      // FPS Counter
      frameCountRef.current++;
      if (now - lastTimeRef.current >= 500) {
        const fps = Math.round((frameCountRef.current * 1000) / (now - lastTimeRef.current));
        onFpsUpdate?.(fps);
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }

      // Display dimensions
      const width = canvas.width / (Math.min(window.devicePixelRatio || 1, 2));
      const height = canvas.height / (Math.min(window.devicePixelRatio || 1, 2));

      // 1. Trail Clear / Fade
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      const trailAlpha = Math.max(0.02, Math.min(config.trailAlpha, 0.9));
      ctx.fillStyle = `rgba(10, 15, 26, ${trailAlpha})`;
      ctx.fillRect(0, 0, width, height);

      // Increment global hue offset for dynamic color shifting
      hueOffsetRef.current = (hueOffsetRef.current + 0.8) % 360;

      // Handle Breath Mode Timer
      if (config.breathMode) {
        breathPhaseRef.current += delta * 0.8; // ~8 sec full breath cycle
        const sinVal = Math.sin(breathPhaseRef.current);
        if (sinVal > 0.3) {
          setBreathText('Inhale...');
        } else if (sinVal < -0.3) {
          setBreathText('Exhale...');
        } else {
          setBreathText('Hold...');
        }
      }

      // Mouse speed calculation
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      mouseRef.current.vx = (mx - mouseRef.current.prevX) * 0.3;
      mouseRef.current.vy = (my - mouseRef.current.prevY) * 0.3;
      mouseRef.current.prevX = mx;
      mouseRef.current.prevY = my;

      // Palette lookup
      const palette = getPaletteById(config.paletteId);

      // 2. Spawn mode emit stream
      if (currentTool === 'spawn' && mouseRef.current.isDown && mouseRef.current.isHovering) {
        for (let i = 0; i < 6; i++) {
          const angle = Math.random() * Math.PI * 2;
          const spd = Math.random() * 4 + 1;
          particlesRef.current.push({
            x: mx + (Math.random() - 0.5) * 10,
            y: my + (Math.random() - 0.5) * 10,
            vx: Math.cos(angle) * spd + mouseRef.current.vx * 0.2,
            vy: Math.sin(angle) * spd + mouseRef.current.vy * 0.2,
            radius: Math.random() * config.particleSize + 1.2,
            baseRadius: Math.random() * config.particleSize + 1.2,
            color: palette.colors[Math.floor(Math.random() * palette.colors.length)],
            hue: (hueOffsetRef.current + Math.random() * 60) % 360,
            life: 0,
            maxLife: 1,
            mass: 1,
            friction: config.friction
          });
        }
        if (particlesRef.current.length > config.particleCount * 1.5) {
          particlesRef.current.splice(0, 6);
        }

        // Trigger gentle crystalline sparkle when spawning particles
        if (Math.random() < 0.25) {
          zenAudio.playSpawnSparkle(mx / (width || 1));
        }
      }

      // 3. Update & Render Shockwaves
      for (let s = shockwavesRef.current.length - 1; s >= 0; s--) {
        const sw = shockwavesRef.current[s];
        sw.radius += 8;
        if (sw.radius > sw.maxRadius) {
          shockwavesRef.current.splice(s, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = Math.max(1, 4 * (1 - sw.radius / sw.maxRadius));
        ctx.globalAlpha = (1 - sw.radius / sw.maxRadius) * 0.8;
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      }

      // Glow setting
      if (config.glowEffect) {
        ctx.shadowBlur = 8;
        ctx.shadowColor = palette.colors[0];
      } else {
        ctx.shadowBlur = 0;
      }

      // 4. Particle Physics Engine
      const particles = particlesRef.current;
      const pLen = particles.length;

      // Breath expansion multiplier
      const breathForceMult = config.breathMode ? Math.sin(breathPhaseRef.current) * 1.5 : 1.0;

      for (let i = 0; i < pLen; i++) {
        const p = particles[i];

        if (!isPlaying) {
          // Render static
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
          continue;
        }

        // Apply Gravity
        p.vx += config.gravityX;
        p.vy += config.gravityY;

        // Apply Turbulence (Noise wind effect)
        if (config.turbulence > 0) {
          const turbAngle = (p.x * 0.005 + p.y * 0.005 + now * 0.0005) * Math.PI * 4;
          p.vx += Math.cos(turbAngle) * config.turbulence * 0.15;
          p.vy += Math.sin(turbAngle) * config.turbulence * 0.15;
        }

        // Distance to Mouse
        const dx = mx - p.x;
        const dy = my - p.y;
        const distSq = dx * dx + dy * dy;
        const dist = Math.sqrt(distSq) || 1;

        // Effective Force Radius & Strength
        let forceRadius = config.forceRadius;
        if (config.breathMode) {
          forceRadius *= 0.8 + Math.sin(breathPhaseRef.current) * 0.4;
        }

        // Shockwave forces on particles
        for (let s = 0; s < shockwavesRef.current.length; s++) {
          const sw = shockwavesRef.current[s];
          const swDx = p.x - sw.x;
          const swDy = p.y - sw.y;
          const swDist = Math.sqrt(swDx * swDx + swDy * swDy);
          if (Math.abs(swDist - sw.radius) < 30) {
            const pushAngle = Math.atan2(swDy, swDx);
            const push = (1 - Math.abs(swDist - sw.radius) / 30) * sw.strength;
            p.vx += Math.cos(pushAngle) * push;
            p.vy += Math.sin(pushAngle) * push;
          }
        }

        // Mouse Interactions
        if ((mouseRef.current.isHovering || mouseRef.current.isDown) && dist < forceRadius) {
          const normDist = 1 - dist / forceRadius;
          const force = normDist * normDist * config.forceStrength * breathForceMult;

          if (currentTool === 'attract') {
            p.vx += (dx / dist) * force * 0.8;
            p.vy += (dy / dist) * force * 0.8;
          } else if (currentTool === 'repel') {
            p.vx -= (dx / dist) * force * 1.2;
            p.vy -= (dy / dist) * force * 1.2;
          } else if (currentTool === 'vortex') {
            // Tangential spiral force
            const angle = Math.atan2(dy, dx);
            const tangentX = -Math.sin(angle);
            const tangentY = Math.cos(angle);
            // Combine inward attraction + tangential orbit
            p.vx += (tangentX * force * 1.5) + (dx / dist) * force * 0.3;
            p.vy += (tangentY * force * 1.5) + (dy / dist) * force * 0.3;
          } else if (currentTool === 'blackhole') {
            // Strong inward pull + event horizon spin
            p.vx += (dx / dist) * force * 2.2;
            p.vy += (dy / dist) * force * 2.2;
            if (dist < 20) {
              p.vx += (Math.random() - 0.5) * 8;
              p.vy += (Math.random() - 0.5) * 8;
            }
          }
        }

        // Apply Friction
        p.vx *= config.friction;
        p.vy *= config.friction;

        // Cap Maximum Speed
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (speed > config.maxSpeed) {
          p.vx = (p.vx / speed) * config.maxSpeed;
          p.vy = (p.vy / speed) * config.maxSpeed;
        }

        // Update Position
        p.x += p.vx;
        p.y += p.vy;

        // Boundary handling
        if (config.bounceEdges) {
          if (p.x < p.radius) {
            p.x = p.radius;
            p.vx *= -0.8;
          } else if (p.x > width - p.radius) {
            p.x = width - p.radius;
            p.vx *= -0.8;
          }

          if (p.y < p.radius) {
            p.y = p.radius;
            p.vy *= -0.8;
          } else if (p.y > height - p.radius) {
            p.y = height - p.radius;
            p.vy *= -0.8;
          }
        } else {
          // Smooth Screen Wrap
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          if (p.y > height + 20) p.y = -20;
        }

        // Calculate Color based on ColorMode
        p.color = getParticleColor(
          config.colorMode,
          palette,
          config.customHue,
          speed,
          config.maxSpeed,
          dist,
          config.forceRadius,
          p.x / width,
          p.y / height,
          hueOffsetRef.current
        );

        // Draw Particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      // 5. Connect Lines Mode (Sacred Constellation Mesh)
      if (config.connectLines && pLen < 800) {
        ctx.shadowBlur = 0;
        const maxDistSq = (config.maxConnectDistance || 70) ** 2;
        ctx.lineWidth = 0.6;

        for (let i = 0; i < pLen; i += 2) {
          const p1 = particles[i];
          for (let j = i + 1; j < pLen; j += 3) {
            const p2 = particles[j];
            const dX = p1.x - p2.x;
            const dY = p1.y - p2.y;
            const dSq = dX * dX + dY * dY;

            if (dSq < maxDistSq) {
              const alpha = (1 - dSq / maxDistSq) * 0.4;
              ctx.strokeStyle = p1.color;
              ctx.globalAlpha = alpha;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        }
        ctx.globalAlpha = 1.0;
      }

      // 6. Draw Mouse Force Ring Indicator
      if (mouseRef.current.isHovering && currentTool !== 'spawn') {
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(mx, my, config.forceRadius, 0, Math.PI * 2);
        ctx.strokeStyle = mouseRef.current.isDown ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.restore();
    };

    animFrameId.current = requestAnimationFrame(render);

    return () => {
      if (animFrameId.current) {
        cancelAnimationFrame(animFrameId.current);
      }
    };
  }, [config, currentTool, isPlaying, onFpsUpdate]);

  // Event Handlers for Mouse / Touch
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    mouseRef.current.x = x;
    mouseRef.current.y = y;
    mouseRef.current.isHovering = true;

    // Optional subtle audio feedback when moving smoothly
    if (Math.random() < 0.03) {
      zenAudio.playChime(0.15);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    mouseRef.current.isDown = true;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    mouseRef.current.x = x;
    mouseRef.current.y = y;

    zenAudio.init(); // Initialize audio context on first click
    zenAudio.playWaterDrop(x / (rect.width || 1), y / (rect.height || 1));

    if (currentTool !== 'spawn') {
      createShockwave(x, y);
    }

    onCanvasClick?.();
  };

  const handlePointerUp = () => {
    mouseRef.current.isDown = false;
  };

  const handlePointerLeave = () => {
    mouseRef.current.isHovering = false;
    mouseRef.current.isDown = false;
    mouseRef.current.x = -1000;
    mouseRef.current.y = -1000;
  };

  return (
    <div className="relative w-full h-full overflow-hidden select-none bg-slate-950">
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        className="block w-full h-full cursor-crosshair touch-none"
      />

      {/* Breath Guide Overlay */}
      {config.breathMode && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <div className="w-64 h-64 rounded-full border border-teal-400/20 bg-teal-500/5 animate-pulse flex flex-col items-center justify-center backdrop-blur-[2px]">
            <span className="text-2xl font-light text-teal-200 tracking-widest font-mono transition-all duration-700">
              {breathText}
            </span>
            <span className="text-xs text-teal-400/60 mt-2 font-sans tracking-wider">
              Focus on the rhythm of the stardust
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
