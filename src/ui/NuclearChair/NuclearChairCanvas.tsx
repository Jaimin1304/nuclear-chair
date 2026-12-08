import { useEffect, useRef } from 'react';
import type { EndingId, OriginId, TalentAvatar } from '../../game/state';
import {
  SCENE_H,
  SCENE_W,
  renderPortrait,
  renderSceneFrame,
  renderTalentPortrait,
  type OfficeStaffSprite,
} from './animator';

export interface NuclearChairCanvasProps {
  intensity?: number;
  actorId?: string;
  variant?: number;
  origin?: OriginId;
  extraVictims?: string[];
  training?: boolean;
  trainingPct?: number;
  crowd?: number;
  /** Optional real hired employees rendered as pixel chibis inside idle HQ office. */
  staff?: OfficeStaffSprite[];
  /** Optional founder avatar override for spin-off rivals. */
  actorAvatar?: TalentAvatar;
  /** Increment to replay the 6-stage blast sequence from t=0. */
  playKey?: number;
  /** If true, renders a still peak frame (fast for gallery grids). */
  still?: boolean;
  /** Title-screen showcase loop: periodically triggers a juicy preview blast! */
  showcase?: boolean;
  /** Callback fired once at the exact white-flash impact beat (for vibrate / SFX). */
  onImpact?: () => void;
  /** Optional core ending ID to play bespoke looping pixel-art finale animation. */
  endingId?: EndingId;
  className?: string;
  ariaLabel?: string;
}

const BLAST_DURATION_MS = 2900;
const SHOWCASE_CYCLE_MS = 4600;
const LOOP_PERIOD_MS = 2200;

export function NuclearChairCanvas({
  intensity = 0,
  actorId = 'player',
  variant = 0,
  origin = 'garage',
  extraVictims,
  training = false,
  trainingPct = 0,
  crowd = 0,
  staff,
  actorAvatar,
  playKey = 0,
  still = false,
  showcase = false,
  onImpact,
  endingId,
  className = '',
  ariaLabel,
}: NuclearChairCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const impactCallbackRef = useRef(onImpact);
  useEffect(() => {
    impactCallbackRef.current = onImpact;
  }, [onImpact]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (still || reduced) {
      renderSceneFrame(ctx, {
        intensity,
        progress: intensity > 0 ? 0.72 : 0,
        loopPhase: 0.25,
        actorId,
        actorAvatar,
        variant,
        origin,
        extraVictims,
        training,
        trainingPct,
        crowd,
        staff,
        endingId,
      });
      return;
    }

    let raf = 0;
    let start = performance.now();
    let impacted = false;
    const rivalsCycle = ['crown', 'deep', 'rocket', 'titan', 'common', 'moonlake'];

    const draw = (now: number) => {
      const elapsed = now - start;
      const loopPhase = (elapsed % LOOP_PERIOD_MS) / LOOP_PERIOD_MS;

      if (endingId) {
        renderSceneFrame(ctx, {
          intensity,
          progress: 0.74,
          loopPhase,
          actorId,
          actorAvatar,
          variant,
          origin,
          extraVictims,
          endingId,
        });
      } else if (showcase) {
        const cycleIdx = Math.floor(elapsed / SHOWCASE_CYCLE_MS);
        const cycleT = (elapsed % SHOWCASE_CYCLE_MS) / SHOWCASE_CYCLE_MS;
        // Even cycles showcase the selected origin's unique office & CEO live!
        const previewActor =
          cycleIdx % 2 === 0
            ? 'player'
            : rivalsCycle[Math.floor(cycleIdx / 2) % rivalsCycle.length];
        const previewIntensity = [86, 72, 95, 64][cycleIdx % 4];
        if (cycleT < 0.34) {
          renderSceneFrame(ctx, {
            intensity: 0,
            progress: 0,
            loopPhase,
            actorId: previewActor,
            variant,
            origin,
            training: true,
            trainingPct: 88,
          });
        } else {
          const p = Math.min(1, (cycleT - 0.34) / 0.56);
          renderSceneFrame(ctx, {
            intensity: previewIntensity,
            progress: p,
            loopPhase,
            actorId: previewActor,
            variant,
            origin,
            extraVictims: previewIntensity >= 85 ? ['deep', 'titan'] : undefined,
          });
        }
      } else if (intensity > 0) {
        const p = Math.min(1, elapsed / BLAST_DURATION_MS);
        if (!impacted && p >= 0.14) {
          impacted = true;
          impactCallbackRef.current?.();
        }
        renderSceneFrame(ctx, {
          intensity,
          progress: p,
          loopPhase,
          actorId,
          actorAvatar,
          variant,
          origin,
          extraVictims,
        });
      } else {
        renderSceneFrame(ctx, {
          intensity: 0,
          progress: 0,
          loopPhase,
          actorId,
          actorAvatar,
          variant,
          origin,
          training,
          trainingPct,
          crowd,
          staff,
        });
      }
      raf = requestAnimationFrame(draw);
    };

    start = performance.now();
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [
    intensity,
    actorId,
    actorAvatar,
    variant,
    origin,
    extraVictims,
    training,
    trainingPct,
    crowd,
    staff,
    playKey,
    still,
    showcase,
    endingId,
  ]);

  return (
    <div className={`office-scene ${className}`}>
      <canvas
        ref={canvasRef}
        width={SCENE_W}
        height={SCENE_H}
        aria-label={ariaLabel}
      />
    </div>
  );
}

export function CeoPortrait({
  actorId,
  variant = 0,
  origin,
  avatar,
  size = 44,
  className = '',
}: {
  actorId: string;
  variant?: number;
  origin?: OriginId;
  avatar?: TalentAvatar;
  size?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderPortrait(ctx, actorId, variant, 48, avatar, origin);
  }, [actorId, variant, origin, avatar]);

  return (
    <canvas
      ref={ref}
      width={48}
      height={48}
      style={{ width: size, height: size, imageRendering: 'pixelated' }}
      className={`ceo-portrait ${className}`}
      aria-hidden="true"
    />
  );
}

export function TalentPortrait({
  avatar,
  mood,
  size = 44,
  className = '',
}: {
  avatar: TalentAvatar;
  mood?: number;
  size?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderTalentPortrait(ctx, avatar, mood, 48);
  }, [avatar, mood]);

  return (
    <canvas
      ref={ref}
      width={48}
      height={48}
      style={{ width: size, height: size, imageRendering: 'pixelated' }}
      className={`ceo-portrait ${className}`}
      aria-hidden="true"
    />
  );
}
