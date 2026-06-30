import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { FUEL_MAX } from "../constants.js";

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function flatDistance(a, b) {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dz * dz);
}

/* ─── HELD LANTERN VISUAL ───────────────────────────────────────────── */
export function HeldLantern({ hasLantern, fuelRef, isPaused }) {
  const { camera } = useThree();
  const groupRef    = useRef(null);
  const glassRef    = useRef(null);
  const flameRef    = useRef(null);      // visible flame cone mesh
  const fireLightRef = useRef(null);     // dedicated fire PointLight
  const bobPhase    = useRef(0);
  const prevPosition = useRef(new THREE.Vector3());

  useEffect(() => {
    if (camera) {
      prevPosition.current.copy(camera.position);
    }
  }, [camera]);

  useFrame((state, delta) => {
    // ── Safety guards ──────────────────────────────────────────────────
    if (!groupRef.current || !hasLantern || isPaused) return;
    if (fuelRef == null) return;

    const t         = state.clock.getElapsedTime();
    const fuelRatio = clamp((fuelRef?.current ?? FUEL_MAX) / FUEL_MAX, 0, 1);

    // ── Bob / sway animation ───────────────────────────────────────────
    const currentPos = camera.position;
    const distMoved  = currentPos.distanceTo(prevPosition.current);
    const moving     = distMoved > 0.002;
    prevPosition.current.copy(currentPos);

    bobPhase.current += delta * (moving ? 7.0 : 1.5);

    const bobY = Math.sin(bobPhase.current) * (moving ? 0.012 : 0.003);
    const bobX = Math.cos(bobPhase.current * 0.5) * (moving ? 0.008 : 0.001);

    groupRef.current.position.set(0.21 + bobX, -0.21 + bobY, -0.38);
    groupRef.current.rotation.z = Math.sin(bobPhase.current * 0.5) * (moving ? 0.07 : 0.01);
    groupRef.current.rotation.x = Math.cos(bobPhase.current) * (moving ? 0.035 : 0.004);

    // ── Organic fire flicker: 3 sin waves at prime-ish frequencies ─────
    // Each wave runs at a different speed so they never fully repeat —
    // together they approximate the chaotic energy of a real oil flame.
    const f1 = Math.sin(t * 7.8)          * 0.20;   // slow sway
    const f2 = Math.sin(t * 17.3 + 0.73)  * 0.10;   // medium dance
    const f3 = Math.sin(t * 31.9 + 1.91)  * 0.05;   // fast sputter
    // Random spike — amplitude grows as fuel depletes (unstable flame)
    const spikeAmp    = fuelRatio < 0.15 ? 0.55 : fuelRatio < 0.35 ? 0.22 : 0.06;
    const flickerOffset = f1 + f2 + f3 + (Math.random() - 0.5) * spikeAmp;

    // ── Glass orb: diffuse emissive glow behind the glass ─────────────
    if (glassRef.current) {
      const base = 0.5 + fuelRatio * 1.3;
      glassRef.current.material.emissiveIntensity = Math.max(0, base + flickerOffset);
      if (fuelRatio < 0.15) {
        glassRef.current.material.color.setStyle("#cc4400");
        glassRef.current.material.emissive.setStyle("#880000");
      } else {
        glassRef.current.material.color.setStyle("#ffbb55");
        glassRef.current.material.emissive.setStyle("#ff6a1a");
      }
    }

    // ── Flame cone: visible hot-spot inside the neck ───────────────────
    if (flameRef.current) {
      // Scale pulsing: flame breathes in sync with the light flicker
      const fs = Math.max(0.2, 1.0 + flickerOffset * 0.55);
      flameRef.current.scale.setScalar(fs);
      // Colour: white-yellow at full fuel → deep orange-red at critical
      flameRef.current.material.color.setStyle(
        fuelRatio < 0.15 ? "#ff4400" :
        fuelRatio < 0.40 ? "#ff8800" :
                           "#ffffc0"
      );
    }

    // ── Fire PointLight: actual scene illumination from the lantern ────
    if (fireLightRef.current) {
      // Stepped base intensity matched to fuel level
      const baseI =
        fuelRatio >= 0.70 ? 4.2 :
        fuelRatio >= 0.40 ? 2.8 :
        fuelRatio >= 0.15 ? 1.3 : 0.45;
      fireLightRef.current.intensity = Math.max(0, baseI * (1.0 + flickerOffset));
      // Hue shifts: warm amber → aggressive red-orange as fuel dies
      fireLightRef.current.color.setStyle(
        fuelRatio < 0.15 ? "#ff4400" :
        fuelRatio < 0.40 ? "#ff7722" :
                           "#ffaa44"
      );
    }
  });

  if (!hasLantern) return null;

  return (
    <primitive object={camera}>
      <group ref={groupRef} position={[0.21, -0.21, -0.38]}>

        {/* ── Metal handle ── */}
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.1, 6]} />
          <meshStandardMaterial color="#2a1a10" roughness={0.7} metalness={0.4} />
        </mesh>

        {/* ── Lantern body (dark bronze cylinder) ── */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.028, 0.032, 0.14, 8]} />
          <meshStandardMaterial color="#6b3010" roughness={0.45} metalness={0.35} />
        </mesh>

        {/* ── Glass orb: soft diffuse glow (emissive driven in useFrame) ── */}
        <mesh ref={glassRef} position={[0, 0.06, 0]}>
          <sphereGeometry args={[0.026, 12, 12]} />
          <meshStandardMaterial
            color="#ffbb55"
            emissive="#ff6a1a"
            emissiveIntensity={1.8}
            transparent
            opacity={0.82}
          />
        </mesh>

        {/* ── Visible flame cone: MeshBasicMaterial = self-lit, always bright ── */}
        {/* Positioned at the neck opening just above the glass orb            */}
        <mesh ref={flameRef} position={[0, 0.12, 0]}>
          {/* Small upward-pointing cone: bottom radius, height, segments      */}
          <coneGeometry args={[0.009, 0.024, 7]} />
          {/*
            MeshBasicMaterial ignores all scene lighting — it renders its
            full colour value regardless of ambient or directional lights,
            making it appear genuinely incandescent even in pitch darkness.
          */}
          <meshBasicMaterial color="#ffffc0" toneMapped={false} />
        </mesh>

        {/* ── Fire PointLight: illuminates nearby hands / walls ── */}
        {/* Intensity and colour are updated every frame in useFrame */}
        <pointLight
          ref={fireLightRef}
          color="#ffaa44"
          intensity={2.8}
          distance={9}
          decay={1.4}
        />

        {/* ── Top cap ── */}
        <mesh position={[0, 0.15, 0]}>
          <coneGeometry args={[0.032, 0.05, 8]} />
          <meshStandardMaterial color="#2a1a10" roughness={0.7} metalness={0.4} />
        </mesh>

        {/* ── Base disk ── */}
        <mesh position={[0, -0.02, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.018, 8]} />
          <meshStandardMaterial color="#2a1a10" roughness={0.7} metalness={0.4} />
        </mesh>

      </group>
    </primitive>
  );
}

/* ─── PLAYER LIGHT ───────────────────────────────────────────────────── */
export function PlayerLight({ phaseRef, fuelRef, hasLanternRef, isPaused }) {
  const { camera } = useThree();
  const spotRef = useRef(null);
  const glowRef = useRef(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const direction = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    // Safety: own refs must be mounted
    if (!spotRef.current || !glowRef.current || isPaused) return;
    // Safety: ref props may be undefined during level transitions
    if (phaseRef == null || hasLanternRef == null || fuelRef == null) return;
    const phase = phaseRef.current ?? "hunt";
    const hasLantern = hasLanternRef.current ?? false;

    if (!hasLantern) {
      spotRef.current.intensity = 0;
      glowRef.current.intensity = 0;
      return;
    }

    const ritual = phase === "ritual";
    const t = state.clock.getElapsedTime();
    const fuelRatio = clamp((fuelRef.current ?? FUEL_MAX) / FUEL_MAX, 0, 1);

    if (fuelRatio <= 0) {
      spotRef.current.intensity = 0;
      glowRef.current.intensity = 0;
      return;
    }

    const lowFuel = fuelRatio < 0.40;
    const flicker = lowFuel
      ? clamp(0.18 + Math.sin(t * 14) * 0.25 + (Math.random() - 0.5) * 0.22, 0.02, 1.35)
      : 1;

    const baseIntensity = fuelRatio >= 0.70 ? 3.8 : fuelRatio >= 0.40 ? 2.3 : fuelRatio >= 0.15 ? 1.0 : 0.35;
    const baseDistance = fuelRatio >= 0.70 ? 16 : fuelRatio >= 0.40 ? 12 : fuelRatio >= 0.15 ? 8 : 4;

    camera.getWorldDirection(direction);
    target.position.copy(camera.position).addScaledVector(direction, (ritual ? 7 : 11) * (0.45 + fuelRatio * 0.55));
    target.updateMatrixWorld();
    spotRef.current.target = target;
    // Spotlight is now a soft directional accent layered on top of the
    // omnidirectional glow below, not the main source of light.
    spotRef.current.intensity = (ritual ? 0.9 : 1.3) * baseIntensity * flicker * 0.5;
    spotRef.current.distance = (ritual ? 10 : baseDistance) * (0.42 + fuelRatio * 0.58);

    // Omnidirectional fire glow: this is the real "I'm carrying a lit lamp"
    // radius — lights the player and surroundings in every direction,
    // independent of where the camera is looking.
    glowRef.current.intensity = (ritual ? 2.0 : 2.8) * (fuelRatio >= 0.70 ? 1.0 : fuelRatio >= 0.40 ? 0.7 : fuelRatio >= 0.15 ? 0.42 : 0.16) * flicker;
    glowRef.current.distance = 7 + fuelRatio * 6;
  });

  return (
    <>
      <primitive object={target} />
      <primitive object={camera}>
        <spotLight ref={spotRef} color="#ffd38a" angle={0.75} penumbra={0.85} distance={16} decay={1.6} castShadow intensity={0} />
        <pointLight ref={glowRef} color="#ff8a3d" distance={13} decay={1.4} intensity={0} />
      </primitive>
    </>
  );
}

/* ─── KHYAA (GHOST) ─────────────────────────────────────────────────── */
export function Khyaa({
  id = 0,
  level = 1,
  phaseRef,
  playerRef,
  fuelRef,
  onAttack, // onAttack(damage) called when attacking
  onThreat,
  patrolOrigin,
  patrolRadius = 4,
  detectionRange = 12,
  isPaused
}) {
  const groupRef = useRef(null);
  const eyeLightRef = useRef(null);
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const tempDirection = useMemo(() => new THREE.Vector3(), []);

  const startX = patrolOrigin[0];
  const startZ = patrolOrigin[2];

  const lastAttackTime = useRef(0);
  const lungeTimer = useRef(0);

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.set(startX, 0, startZ);
    }
    lastAttackTime.current = 0;
    lungeTimer.current = 0;
  }, [startX, startZ]);

  useFrame((state, delta) => {
    if (isPaused) return;

    // Safety: ref props themselves may be undefined during level transitions —
    // guard before any .current access to prevent "Cannot read properties of
    // undefined (reading 'current')" crashes.
    if (playerRef == null || phaseRef == null || fuelRef == null) return;

    // Safety: inner .current values may be null/uninitialized during remount
    const player = playerRef.current;
    if (!player) return;

    const phaseVal = phaseRef.current;
    if (!groupRef.current || phaseVal === "menu" || phaseVal === "won" || phaseVal === "lost") return;
    
    const t = state.clock.getElapsedTime();
    const enemy = groupRef.current.position;
    const distance = flatDistance(enemy, player);
    const ritual = phaseVal === "ritual";

    if (ritual) return;

    // Safety: fuelRef.current may be null during the first frame after remount
    const fuelRatio = clamp((fuelRef.current ?? FUEL_MAX) / FUEL_MAX, 0, 1);
    let speed = 0.92;
    if (level === 1) {
      speed = 0.95;
    } else {
      speed = 1.35;
    }

    if (fuelRatio < 0.35) {
      speed += 0.28;
    }
    if (fuelRatio < 0.12) {
      speed += 0.45;
    }

    const aggressiveDetectionRange = detectionRange + (fuelRatio < 0.35 ? 2.8 : 0) + (fuelRatio < 0.12 ? 4.6 : 0);

    onThreat(distance, id);

    // 1. Attack detection and trigger
    const attackRange = fuelRatio < 0.12 ? 1.0 : fuelRatio < 0.35 ? 1.2 : 1.35;
    if (phaseVal === "hunt" && distance < attackRange) {
      if (t - lastAttackTime.current > 1.5) { // 1.5s cooldown
        lastAttackTime.current = t;
        lungeTimer.current = 0.35; // 0.35s lunge animation
        onAttack(fuelRatio < 0.12 ? 28 : fuelRatio < 0.35 ? 24 : 20); // 20 damage
      }
    }

    // 2. Movement
    const shouldChase = distance < aggressiveDetectionRange && !ritual;
    if (shouldChase) {
      targetPos.set(player.x, 0, player.z);
    } else {
      const angle = t * 0.5 + id * Math.PI;
      targetPos.set(
        startX + Math.cos(angle) * patrolRadius,
        0,
        startZ + Math.sin(angle) * patrolRadius
      );
    }

    tempDirection.subVectors(targetPos, enemy);
    tempDirection.y = 0;
    if (tempDirection.lengthSq() > 0.001) {
      tempDirection.normalize();
      enemy.addScaledVector(tempDirection, speed * delta);
    }

    // 3. Floating and Lunge animation scaling
    let lungeScale = 1.0;
    if (lungeTimer.current > 0) {
      lungeTimer.current -= delta;
      lungeScale = 1.0 + Math.sin((lungeTimer.current / 0.35) * Math.PI) * 0.45;
    }

    enemy.y = Math.sin(t * 3.2 + id) * 0.05;
    groupRef.current.lookAt(player.x, 1.1, player.z);
    groupRef.current.scale.set(lungeScale, lungeScale, lungeScale);

    if (eyeLightRef.current) {
      eyeLightRef.current.intensity = 2.2 + Math.sin(t * 7 + id) * 0.8 + (lungeTimer.current > 0 ? 3.0 : 0);
    }
  });

  return (
    <group ref={groupRef} position={[startX, 0, startZ]}>
      {/* Body spheres */}
      <mesh position={[0, 1.02, 0]} scale={[0.88, 1.35, 0.62]} castShadow><sphereGeometry args={[0.76, 18, 18]} /><meshStandardMaterial color="#060504" roughness={0.96} emissive="#150302" emissiveIntensity={0.65} /></mesh>
      <mesh position={[0, 1.92, 0.05]} scale={[0.78, 0.72, 0.68]} castShadow><sphereGeometry args={[0.64, 18, 18]} /><meshStandardMaterial color="#050403" roughness={0.98} emissive="#1c0202" emissiveIntensity={0.75} /></mesh>
      {/* Hair spikes */}
      {Array.from({ length: 14 }).map((_, index) => {
        const angle = (index / 14) * Math.PI * 2;
        return (
          <mesh key={index} position={[Math.cos(angle) * 0.48, 2.05 + Math.sin(index) * 0.08, Math.sin(angle) * 0.48]} rotation={[Math.PI / 2, 0, -angle]} castShadow>
            <coneGeometry args={[0.08, 0.48, 6]} />
            <meshStandardMaterial color="#090706" roughness={1} />
          </mesh>
        );
      })}
      {/* Arms */}
      {[-0.52, 0.52].map((side) => (
        <group key={side} position={[side, 1.1, 0.04]} rotation={[0, 0, side > 0 ? -0.34 : 0.34]}>
          <mesh position={[side * 0.28, -0.22, 0]} scale={[0.28, 1.05, 0.22]} castShadow><sphereGeometry args={[0.42, 12, 12]} /><meshStandardMaterial color="#050403" roughness={0.94} /></mesh>
          <mesh position={[side * 0.48, -0.9, 0.12]} rotation={[0.9, 0, side > 0 ? -0.55 : 0.55]}><coneGeometry args={[0.08, 0.58, 6]} /><meshStandardMaterial color="#1a1210" roughness={0.88} /></mesh>
        </group>
      ))}
      {/* Red Eyes */}
      <mesh position={[-0.23, 1.98, 0.56]}><sphereGeometry args={[0.075, 10, 10]} /><meshStandardMaterial color="#ff5533" emissive="#ff1600" emissiveIntensity={6.4} /></mesh>
      <mesh position={[0.23, 1.98, 0.56]}><sphereGeometry args={[0.075, 10, 10]} /><meshStandardMaterial color="#ff5533" emissive="#ff1600" emissiveIntensity={6.4} /></mesh>
      <pointLight ref={eyeLightRef} position={[0, 1.98, 0.64]} color="#ff2d18" intensity={2.8} distance={5} decay={2.4} />
    </group>
  );
}

/* ─── RITUAL MONSTERS (DECORATIVE FLOATING SHADOWS) ───────────────── */
export function RitualMonster({ monster, playerRef, index }) {
  const ref = useRef(null);
  useFrame((state) => {
    // Safety: own ref and playerRef prop + its .current must all be valid
    if (!ref.current) return;
    if (playerRef == null || playerRef.current == null) return;
    const t = state.clock.getElapsedTime();
    const sway = Math.sin(t * (1.8 + index * 0.2) + index) * 0.4;
    const angle = monster.angle + sway * 0.08;
    ref.current.position.x = Math.cos(angle) * monster.radius;
    ref.current.position.z = Math.sin(angle) * monster.radius;
    ref.current.position.y = Math.sin(t * 2.1 + index) * 0.08;
    ref.current.lookAt(playerRef.current.x, 1.2, playerRef.current.z);
    ref.current.scale.setScalar(monster.scale + Math.sin(t * 8 + index) * 0.04);
  });
  return (
    <group ref={ref}>
      <mesh position={[0, 1.12, 0]} castShadow><sphereGeometry args={[0.72, 16, 16]} /><meshStandardMaterial color="#050404" roughness={0.9} emissive="#1d0303" emissiveIntensity={0.8} /></mesh>
      <mesh position={[0, 0.58, 0]} scale={[0.8, 1.45, 0.55]} castShadow><sphereGeometry args={[0.75, 16, 16]} /><meshStandardMaterial color="#080606" roughness={0.94} emissive="#120303" emissiveIntensity={0.45} /></mesh>
      <mesh position={[-0.22, 1.22, 0.62]}><sphereGeometry args={[0.06, 8, 8]} /><meshStandardMaterial color="#ff4a2a" emissive="#ff1900" emissiveIntensity={5.4} /></mesh>
      <mesh position={[0.22, 1.22, 0.62]}><sphereGeometry args={[0.06, 8, 8]} /><meshStandardMaterial color="#ff4a2a" emissive="#ff1900" emissiveIntensity={5.4} /></mesh>
    </group>
  );
}

export function RitualMonsters({ phase, playerRef }) {
  const monsters = useMemo(() => {
    if (phase !== "ritual") return [];
    return Array.from({ length: 6 }).map((_, index) => {
      const angle = (index / 6) * Math.PI * 2;
      return {
        id: index,
        angle,
        radius: 11.0 + Math.random() * 2.0,
        scale: 0.85 + Math.random() * 0.35,
      };
    });
  }, [phase]);

  if (phase !== "ritual") return null;

  return (
    <group>
      {monsters.map((monster, index) => (
        <RitualMonster key={monster.id} monster={monster} playerRef={playerRef} index={index} />
      ))}
    </group>
  );
}