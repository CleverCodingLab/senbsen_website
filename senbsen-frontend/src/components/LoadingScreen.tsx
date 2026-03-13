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
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        background:
          "radial-gradient(circle at top, rgba(193, 154, 107, 0.15), transparent 35%), linear-gradient(180deg, #0f1419 0%, #151c24 100%)",
        zIndex: 9999,
        padding: "2rem",
      }}
    >
      <div
        style={{
          width: "min(28rem, 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1.5rem",
        }}
      >
        <img
          src={senbsenLogo}
          alt="Senbsen Logo"
          style={{ width: "clamp(10rem, 28vw, 15rem)", height: "auto" }}
        />

        <div style={{ width: "100%" }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              color: "white",
              marginBottom: "0.75rem",
              gap: "1rem",
            }}
          >
            <span
              style={{
                fontSize: "0.85rem",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.72)",
              }}
            >
              Crafting...
            </span>
            <span
              style={{
                fontSize: "clamp(2rem, 6vw, 3.5rem)",
                fontWeight: 700,
                lineHeight: 1,
                fontVariantNumeric: "tabular-nums",
                color: "white",
              }}
            >
              {progressValue}%
            </span>
          </div>

          <div
            style={{
              width: "100%",
              height: "0.5rem",
              borderRadius: "999px",
              overflow: "hidden",
              background: "rgba(255,255,255,0.12)",
              boxShadow: "inset 0 1px 2px rgba(0,0,0,0.35)",
            }}
          >
            <div
              style={{
                width: `${progressValue}%`,
                height: "100%",
                borderRadius: "inherit",
                background: "linear-gradient(90deg, #c19a6b 0%, #f3d6ae 100%)",
                boxShadow: "0 0 18px rgba(243, 214, 174, 0.35)",
                transition: "width 120ms linear",
              }}
            />
          </div>

          <p
            style={{
              margin: "0.9rem 0 0",
              color: "rgba(255,255,255,0.64)",
              fontSize: "0.95rem",
              textAlign: "center",
            }}
          >
            {BRAND_SLOGAN}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
