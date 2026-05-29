import { useEffect, useRef, useState } from "react";

import senbsenLogo from "@/assets/Logo Senbsen.png";

type LoadingScreenProps = {
  complete?: boolean;
};

const FAST_PHASE_TARGET = 50;
const SLOW_PHASE_CAP = 94;
const FAST_PHASE_DURATION = 900;
const COMPLETE_DURATION = 380;
const BRAND_SLOGAN = "Engineered in Wood, Built with Passion";

const easeOutCubic = (value: number) => 1 - Math.pow(1 - value, 3);

const LoadingScreen = ({ complete = false }: LoadingScreenProps) => {
  const [progress, setProgress] = useState(complete ? 100 : 0);
  const animationFrameRef = useRef<number | null>(null);
  const mountedAtRef = useRef<number | null>(null);
  const completionStartRef = useRef<number | null>(null);
  const completionFromRef = useRef<number>(FAST_PHASE_TARGET);

  useEffect(() => {
    const tick = (timestamp: number) => {
      if (mountedAtRef.current === null) {
        mountedAtRef.current = timestamp;
      }

      const elapsed = timestamp - mountedAtRef.current;
      const fastPhaseRatio = Math.min(elapsed / FAST_PHASE_DURATION, 1);
      const fastPhaseProgress = FAST_PHASE_TARGET * easeOutCubic(fastPhaseRatio);

      setProgress((current) => {
        if (complete) {
          if (completionStartRef.current === null) {
            completionStartRef.current = timestamp;
            completionFromRef.current = Math.max(current, fastPhaseProgress);
          }

          const completionElapsed = timestamp - completionStartRef.current;
          const completionRatio = Math.min(completionElapsed / COMPLETE_DURATION, 1);
          const completedValue =
            completionFromRef.current +
            (100 - completionFromRef.current) * easeOutCubic(completionRatio);

          return Math.min(100, completedValue);
        }

        completionStartRef.current = null;
        const slowPhaseProgress =
          FAST_PHASE_TARGET +
          (SLOW_PHASE_CAP - FAST_PHASE_TARGET) * (1 - Math.exp(-Math.max(elapsed - FAST_PHASE_DURATION, 0) / 2600));

        return Math.max(current, Math.min(SLOW_PHASE_CAP, Math.max(fastPhaseProgress, slowPhaseProgress)));
      });

      animationFrameRef.current = window.requestAnimationFrame(tick);
    };

    animationFrameRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [complete]);

  const progressValue = Math.round(progress);

  return (
    <div className="loading-screen" role="status" aria-live="polite" aria-label="Loading">
      <div className="loading-screen__panel">
        <img src={senbsenLogo} alt="Senbsen Logo" className="loading-screen__logo" />

        <div className="loading-screen__content">
          <div className="loading-screen__header">
            <span className="loading-screen__label">Crafting...</span>
            <span className="loading-screen__percent">{progressValue}%</span>
          </div>

          <progress
            className="loading-screen__progress"
            value={progressValue}
            max={100}
            aria-hidden="true"
          />

          <p className="loading-screen__slogan">{BRAND_SLOGAN}</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
