import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { FUEL_MAX, RITUAL_DURATION, FUEL_DRAIN_PER_SECOND, RITUAL_FUEL_DRAIN_PER_SECOND } from "../constants.js";

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function GameDirector({
  isPaused,
  phaseRef,
  fuelRef,
  hasLanternRef,
  onFuelChange,
  onFuelLow,
  onFuelEmpty,
  onRitualProgress,
  onRitualComplete,
  playPulse,
  timeElapsedRef,
}) {
  const startTime = useRef(null);
  const lastProgress = useRef(-1);
  const lastFuel = useRef(FUEL_MAX);
  const lowFuelWarned = useRef(false);
  const emptyFuelWarned = useRef(false);
  const pulseAt = useRef(0);
  const completed = useRef(false);

  useFrame(({ clock }, delta) => {
    if (isPaused) return;
    const phase = phaseRef.current;
    const active = (phase === "hunt" || phase === "ritual") && hasLanternRef.current;

    // Track active gameplay time
    if (phase === "hunt" || phase === "ritual") {
      timeElapsedRef.current += delta;
    }

    if (active) {
      const drain = phase === "ritual" ? RITUAL_FUEL_DRAIN_PER_SECOND : FUEL_DRAIN_PER_SECOND;
      fuelRef.current = clamp(fuelRef.current - drain * delta, 0, FUEL_MAX);
      const roundedFuel = Math.round(fuelRef.current);
      if (roundedFuel !== lastFuel.current) {
        lastFuel.current = roundedFuel;
        onFuelChange(roundedFuel);
      }
      if (fuelRef.current <= 25 && !lowFuelWarned.current) {
        lowFuelWarned.current = true;
        onFuelLow();
      }
      if (fuelRef.current <= 0 && !emptyFuelWarned.current) {
        emptyFuelWarned.current = true;
        onFuelEmpty();
      }
      if (fuelRef.current > 35) {
        lowFuelWarned.current = false;
        emptyFuelWarned.current = false;
      }
    }

    if (phase !== "ritual") {
      startTime.current = null;
      lastProgress.current = -1;
      pulseAt.current = 0;
      completed.current = false;
      return;
    }

    const now = clock.getElapsedTime();
    if (startTime.current === null) {
      startTime.current = now;
      playPulse();
    }
    const elapsed = now - startTime.current;
    const progress = clamp((elapsed / RITUAL_DURATION) * 100, 0, 100);
    const rounded = Math.floor(progress);
    if (rounded !== lastProgress.current) {
      lastProgress.current = rounded;
      onRitualProgress(rounded);
    }
    if (now > pulseAt.current) {
      pulseAt.current = now + 2.1;
      playPulse();
    }
    if (!completed.current && progress >= 100) {
      completed.current = true;
      onRitualComplete();
    }
  });

  return null;
}
export default GameDirector;
