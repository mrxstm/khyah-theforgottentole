import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { LEVEL_1_ITEMS, LEVEL_CONFIGS } from "../constants.js";

/* ─── GROUND PICKUP LANTERN ─────────────────────────────────────────── */
export function PickupLantern({ visible, nearPlayer, position }) {
  const glowRef = useRef(null);
  const groupRef = useRef(null);

  useFrame(({ clock }) => {
    if (!glowRef.current || !groupRef.current || !visible) return;
    const t = clock.getElapsedTime();
    glowRef.current.intensity = 1.8 + Math.sin(t * 7.3) * 0.4 + Math.sin(t * 19.1) * 0.15;
    groupRef.current.position.y = 0.08 + Math.sin(t * 2.1) * 0.04;
    groupRef.current.rotation.y = t * 0.6;
  });

  if (!visible) return null;

  return (
    <group position={position}>
      <group ref={groupRef}>
        {/* Base disk */}
        <mesh position={[0, -0.08, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 0.07, 10]} />
          <meshStandardMaterial color="#5c3010" roughness={0.5} metalness={0.3} />
        </mesh>
        {/* Body */}
        <mesh position={[0, 0.09, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.14, 0.26, 10]} />
          <meshStandardMaterial color="#7a4020" roughness={0.4} metalness={0.35} />
        </mesh>
        {/* Glass flame orb */}
        <mesh position={[0, 0.27, 0]}>
          <sphereGeometry args={[0.09, 14, 14]} />
          <meshStandardMaterial
            color="#ffbb55"
            emissive="#ff6a1a"
            emissiveIntensity={2.4}
            transparent
            opacity={0.92}
          />
        </mesh>
        {/* Top cap */}
        <mesh position={[0, 0.38, 0]} castShadow>
          <coneGeometry args={[0.14, 0.14, 8]} />
          <meshStandardMaterial color="#5c3010" roughness={0.5} metalness={0.3} />
        </mesh>
        {/* Pickup radius indicator */}
        {nearPlayer && (
          <mesh position={[0, -0.11, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.55, 0.62, 32]} />
            <meshStandardMaterial color="#ffaa44" emissive="#ff6600" emissiveIntensity={1.2} transparent opacity={0.45} />
          </mesh>
        )}
      </group>
      <pointLight ref={glowRef} color="#ffa040" intensity={1.8} distance={5.5} decay={2.2} />
    </group>
  );
}

/* ─── LEVEL 1 SHRINE ────────────────────────────────────────────────── */
export function Shrine({ phase, collectedCount }) {
  const ringRef = useRef(null);
  const ritual = phase === "ritual" || phase === "won";
  const complete = collectedCount >= 3;

  useFrame((state) => {
    if (!ringRef.current) return;
    const t = state.clock.getElapsedTime();
    ringRef.current.rotation.z = t * (ritual ? 0.55 : 0.12);
    ringRef.current.material.emissiveIntensity = ritual ? 2.5 + Math.sin(t * 9) * 1.3 : complete ? 1.15 : 0.22;
  });

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.11, 0]} receiveShadow castShadow><cylinderGeometry args={[2.8, 3.15, 0.22, 6]} /><meshStandardMaterial color="#2b1a17" roughness={0.86} /></mesh>
      <mesh position={[0, 0.34, 0]} receiveShadow castShadow><cylinderGeometry args={[1.62, 1.92, 0.35, 6]} /><meshStandardMaterial color="#42241b" roughness={0.82} /></mesh>
      <mesh position={[0, 1.06, 0]} castShadow><cylinderGeometry args={[0.58, 0.78, 1.08, 8]} /><meshStandardMaterial color="#241614" roughness={0.75} /></mesh>
      <mesh position={[0, 1.82, 0]} castShadow><coneGeometry args={[1.28, 0.84, 4]} /><meshStandardMaterial color="#351a15" roughness={0.72} /></mesh>
      <mesh ref={ringRef} position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.42, 0.025, 10, 128]} />
        <meshStandardMaterial color={complete ? "#ff6f3d" : "#24100c"} emissive={complete ? "#ff4a24" : "#140706"} emissiveIntensity={complete ? 1.2 : 0.2} roughness={0.35} />
      </mesh>
      {LEVEL_1_ITEMS.map((item, index) => {
        const angle = (index / LEVEL_1_ITEMS.length) * Math.PI * 2;
        return (
          <mesh key={item.id} position={[Math.cos(angle) * 3.42, 0.12, Math.sin(angle) * 3.42]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.13, 24]} />
            <meshStandardMaterial color={collectedCount > index ? "#f6a43a" : "#100907"} emissive={collectedCount > index ? "#ff6e2d" : "#000000"} emissiveIntensity={ritual ? 1.8 : 0.45} transparent opacity={0.88} />
          </mesh>
        );
      })}
      {ritual && <pointLight position={[0, 1.2, 0]} color="#ff4f2c" intensity={5.2} distance={9} decay={2.2} />}
    </group>
  );
}

/* ─── LEVEL 1 LAMP OBJECT ───────────────────────────────────────────── */
export function Lamp({ lamp, collected, ritual }) {
  const groupRef = useRef(null);
  const lightRef = useRef(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    
    if (collected) {
      groupRef.current.position.y = -0.5; // hide gathered lamps
      if (lightRef.current) lightRef.current.intensity = 0;
    } else {
      groupRef.current.position.y = 0.52 + Math.sin(t * 2.8) * 0.035;
      groupRef.current.rotation.y = t * 0.8;
      if (lightRef.current) {
        lightRef.current.intensity = 1.6 + Math.sin(t * 11) * 0.35 + (Math.random() - 0.5) * 0.06;
      }
    }
  });

  return (
    <group ref={groupRef} position={lamp.position}>
      {/* Decorative metal frame */}
      <mesh castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.34, 4]} />
        <meshStandardMaterial color="#4a3b32" roughness={0.7} />
      </mesh>
      {/* Oil dish */}
      <mesh position={[0, -0.15, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.06, 0.05, 8]} />
        <meshStandardMaterial color="#a38260" metalness={0.75} roughness={0.25} />
      </mesh>
      {/* Flame visual */}
      {!collected && (
        <mesh position={[0, -0.09, 0]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color="#ffbb44" emissive="#ff6200" emissiveIntensity={3.2} />
        </mesh>
      )}
      {!collected && (
        <pointLight ref={lightRef} color="#ffa550" distance={6} decay={1.8} />
      )}
    </group>
  );
}

/* ─── NEWARI PAGODA TEMPLE (LEVEL 2 ENVIRONMENT) ───────────────────── */
export function NewariTemple({ doorOpen = false }) {
  const doorPivotRef = useRef(null);

  useFrame((_, delta) => {
    if (!doorPivotRef.current) return;
    const target = doorOpen ? -Math.PI * 0.5 : 0;
    const current = doorPivotRef.current.rotation.y;
    doorPivotRef.current.rotation.y += (target - current) * Math.min(1, delta * 5.5);
  });

  return (
    <group position={[0, 0, -16.0]}>
      {/* Stone base plinth */}
      <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
        <boxGeometry args={[7.0, 0.4, 7.0]} />
        <meshStandardMaterial color="#302d2b" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.6, 0]} receiveShadow castShadow>
        <boxGeometry args={[5.5, 0.4, 5.5]} />
        <meshStandardMaterial color="#2b2826" roughness={0.9} />
      </mesh>

      {/* Main walls */}
      <mesh position={[0, 1.8, 0]} receiveShadow castShadow>
        <boxGeometry args={[4.0, 2.0, 4.0]} />
        <meshStandardMaterial color="#612a1f" roughness={0.8} />
      </mesh>

      {/* Wooden door (animated hinge) */}
      <group position={[0.6, 1.4, 2.01]} ref={doorPivotRef}>
        <group position={[-0.6, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.2, 1.6, 0.1]} />
            <meshStandardMaterial color="#211512" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, -0.02]}>
            <boxGeometry args={[1.0, 1.5, 0.05]} />
            <meshStandardMaterial color="#080504" roughness={0.95} />
          </mesh>
        </group>
      </group>

      {/* Roof tier 1 */}
      <mesh position={[0, 3.0, 0]} castShadow>
        <coneGeometry args={[4.2, 1.2, 4]} />
        <meshStandardMaterial color="#bd5133" roughness={0.75} />
      </mesh>

      {/* Upper wall */}
      <mesh position={[0, 3.9, 0]} receiveShadow castShadow>
        <boxGeometry args={[2.5, 1.0, 2.5]} />
        <meshStandardMaterial color="#612a1f" roughness={0.8} />
      </mesh>

      {/* Roof tier 2 */}
      <mesh position={[0, 4.7, 0]} castShadow>
        <coneGeometry args={[2.8, 0.8, 4]} />
        <meshStandardMaterial color="#bd5133" roughness={0.75} />
      </mesh>

      {/* Golden Gajur */}
      <group position={[0, 5.3, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.1, 0.2, 0.4, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.35, 0]} castShadow>
          <coneGeometry args={[0.12, 0.3, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>

      {/* Pillars */}
      {[-1.8, 1.8].map((x) =>
        [-1.8, 1.8].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 1.4, z]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 1.6, 6]} />
            <meshStandardMaterial color="#211512" roughness={0.85} />
          </mesh>
        ))
      )}
    </group>
  );
}

/* ─── LEVEL 2 ALTAR TABLE ───────────────────────────────────────────── */
export function Altar({ phase, collectedCount, position = [0, 0.1, -11.0] }) {
  const complete = collectedCount >= 4;
  const active = phase === "ritual" || phase === "won";
  const glowRef = useRef(null);

  useFrame((state) => {
    if (!glowRef.current) return;
    const t = state.clock.getElapsedTime();
    glowRef.current.intensity = active
      ? 3.5 + Math.sin(t * 12) * 1.5
      : complete
      ? 1.2 + Math.sin(t * 2) * 0.3
      : 0.15;
  });

  return (
    <group position={position}>
      {/* Table base */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.7, 1.0]} />
        <meshStandardMaterial color="#2c1a16" roughness={0.85} />
      </mesh>
      {/* Table top */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.08, 1.2]} />
        <meshStandardMaterial color="#42241b" roughness={0.8} />
      </mesh>

      {/* Incense burners */}
      <mesh position={[-0.5, 0.82, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.08, 0.12, 8]} />
        <meshStandardMaterial color="#544d47" roughness={0.4} metalness={0.8} />
      </mesh>
      <mesh position={[0.5, 0.82, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.08, 0.12, 8]} />
        <meshStandardMaterial color="#544d47" roughness={0.4} metalness={0.8} />
      </mesh>

      {/* Visual placement cues for the 4 artifacts */}
      {[-0.6, -0.2, 0.2, 0.6].map((offset, idx) => (
        <mesh key={idx} position={[offset, 0.77, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.11, 16]} />
          <meshStandardMaterial
            color={collectedCount > idx ? "#ffa040" : "#1a120e"}
            emissive={collectedCount > idx ? "#cc4400" : "#000000"}
            emissiveIntensity={1.2}
          />
        </mesh>
      ))}

      {/* Ritual Glow and Fire light */}
      <pointLight ref={glowRef} position={[0, 1.2, 0]} color="#ff4f18" distance={6} decay={1.8} />
    </group>
  );
}

/* ─── LEVEL 2 CULTURAL COLLECTIBLE ITEMS ───────────────────────────── */
export function CulturalItem({ id, type, position, collected, ritual, altarPosition = null }) {
  const groupRef = useRef(null);
  const baseY = position?.[1] ?? 0.34;

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    if (collected) {
      if (ritual && baseY > -1) {
        // Position them on the altar/shrine in a neat row during ritual
        const xOffset = id === 0 ? -0.4 : id === 1 ? 0 : 0.4;
        // Use provided altarPosition (from level config) or fall back to previous hardcoded altar
        const altar = altarPosition ?? (LEVEL_CONFIGS[2].shrinePosition || [0, 0.1, -10.8]);
        const altarX = altar[0] ?? 0;
        const altarY = altar[1] ?? 0;
        const altarZ = altar[2] ?? 0;
        groupRef.current.position.set(altarX + xOffset, altarY + 0.77, altarZ + 0.0);
        groupRef.current.rotation.y = t * 0.4;
      } else {
        groupRef.current.position.y = -0.5; // hide until ritual
      }
    } else {
      groupRef.current.position.y = baseY + 0.24 + Math.sin(t * 2.5 + id) * 0.04;
      groupRef.current.rotation.y = t * 0.7;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {type === "sukumunda" && (
        <group>
          {/* Base */}
          <mesh castShadow><cylinderGeometry args={[0.18, 0.2, 0.05, 10]} /><meshStandardMaterial color="#b8860b" roughness={0.3} metalness={0.8} /></mesh>
          {/* Stem */}
          <mesh castShadow position={[0, 0.12, 0]}><cylinderGeometry args={[0.03, 0.05, 0.2, 8]} /><meshStandardMaterial color="#8b6508" roughness={0.35} metalness={0.8} /></mesh>
          {/* Carved lamp head */}
          <mesh castShadow position={[0, 0.26, 0]}><coneGeometry args={[0.16, 0.16, 6]} /><meshStandardMaterial color="#b8860b" roughness={0.3} metalness={0.8} /></mesh>
          {!collected && (
            <pointLight position={[0, 0.38, 0]} color="#ffa500" intensity={1.5} distance={3.5} decay={2.0} />
          )}
        </group>
      )}

      {type === "vajra" && (
        <group rotation={[0.4, 0, Math.PI / 4]}>
          {/* Central orb */}
          <mesh castShadow><sphereGeometry args={[0.07, 12, 12]} /><meshStandardMaterial color="#cd7f32" roughness={0.4} metalness={0.85} /></mesh>
          {/* Left prong set */}
          <mesh castShadow position={[-0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.06, 0.18, 6]} /><meshStandardMaterial color="#8b5a2b" roughness={0.45} metalness={0.8} /></mesh>
          {/* Right prong set */}
          <mesh castShadow position={[0.14, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.06, 0.18, 6]} /><meshStandardMaterial color="#8b5a2b" roughness={0.45} metalness={0.8} /></mesh>
          {!collected && (
            <pointLight position={[0, 0.1, 0]} color="#b0e0e6" intensity={1.2} distance={3.0} decay={2.0} />
          )}
        </group>
      )}

      {type === "bell" && (
        <group>
          {/* Bell base */}
          <mesh castShadow><cylinderGeometry args={[0.11, 0.11, 0.03, 12]} /><meshStandardMaterial color="#8a6d3b" roughness={0.18} metalness={0.8} /></mesh>
          {/* Bell body */}
          <mesh castShadow position={[0, 0.09, 0]}><torusGeometry args={[0.12, 0.05, 8, 24]} /><meshStandardMaterial color="#b8860b" roughness={0.22} metalness={0.72} /></mesh>
          {/* Clapper */}
          <mesh castShadow position={[0, 0.12, 0.11]}><sphereGeometry args={[0.025, 10, 10]} /><meshStandardMaterial color="#4d3422" roughness={0.45} /></mesh>
          {!collected && (
            <pointLight position={[0, 0.18, 0]} color="#ffd166" intensity={1.1} distance={2.8} decay={2.0} />
          )}
        </group>
      )}

      {type === "plate" && (
        <group>
          {/* Offering plate */}
          <mesh castShadow><torusGeometry args={[0.16, 0.025, 8, 24]} /><meshStandardMaterial color="#cba16b" roughness={0.22} metalness={0.58} /></mesh>
          <mesh castShadow position={[0, 0.02, 0]}><cylinderGeometry args={[0.12, 0.12, 0.015, 16]} /><meshStandardMaterial color="#8d5c36" roughness={0.4} /></mesh>
          {!collected && (
            <pointLight position={[0, 0.1, 0]} color="#ffb347" intensity={1.0} distance={3.0} decay={2.0} />
          )}
        </group>
      )}

      {type === "incense" && (
        <group>
          {/* Burner base */}
          <mesh castShadow><cylinderGeometry args={[0.10, 0.11, 0.03, 10]} /><meshStandardMaterial color="#4b3527" roughness={0.45} metalness={0.72} /></mesh>
          <mesh castShadow position={[0, 0.09, 0]}><cylinderGeometry args={[0.07, 0.075, 0.18, 10]} /><meshStandardMaterial color="#6d4f39" roughness={0.4} metalness={0.6} /></mesh>
          <mesh castShadow position={[0, 0.18, 0]}><cylinderGeometry args={[0.045, 0.045, 0.04, 10]} /><meshStandardMaterial color="#8b5a2b" roughness={0.35} /></mesh>
          {!collected && (
            <pointLight position={[0, 0.2, 0]} color="#ff9f5d" intensity={1.2} distance={3.2} decay={2.0} />
          )}
        </group>
      )}

      {type === "karuwa" && (
        <group>
          {/* Pot base */}
          <mesh castShadow><sphereGeometry args={[0.15, 12, 12]} /><meshStandardMaterial color="#b8860b" roughness={0.32} metalness={0.78} /></mesh>
          {/* Tall neck */}
          <mesh castShadow position={[0, 0.16, 0]}><cylinderGeometry args={[0.06, 0.08, 0.14, 8]} /><meshStandardMaterial color="#8b6508" roughness={0.35} metalness={0.8} /></mesh>
          {/* Rim cap */}
          <mesh castShadow position={[0, 0.24, 0]}><torusGeometry args={[0.06, 0.015, 6, 16]} /><meshStandardMaterial color="#b8860b" roughness={0.3} metalness={0.8} /></mesh>
          {/* Small spout */}
          <mesh castShadow position={[0.1, 0.06, 0]} rotation={[0, 0, -0.6]}><cylinderGeometry args={[0.02, 0.012, 0.12, 6]} /><meshStandardMaterial color="#8b6508" roughness={0.35} metalness={0.8} /></mesh>
          {!collected && (
            <pointLight position={[0, 0.28, 0]} color="#ff7f50" intensity={1.3} distance={3.2} decay={2.0} />
          )}
        </group>
      )}
      {type === "beads" && (
        <group>
          {/* Torus bead strand ring */}
          <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.14, 0.012, 8, 36]} />
            <meshStandardMaterial color="#8b1a1a" roughness={0.5} metalness={0.1} />
          </mesh>
          {/* Individual beads along the strand */}
          {Array.from({ length: 18 }).map((_, i) => {
            const a = (i / 18) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0]} castShadow>
                <sphereGeometry args={[0.022, 8, 8]} />
                <meshStandardMaterial color={i % 3 === 0 ? "#d4af37" : "#8b1a1a"} roughness={0.3} metalness={0.6} />
              </mesh>
            );
          })}
          {/* Pendant drop */}
          <mesh castShadow position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.018, 0.012, 0.1, 8]} />
            <meshStandardMaterial color="#d4af37" roughness={0.25} metalness={0.85} />
          </mesh>
          {!collected && (
            <pointLight position={[0, 0.12, 0]} color="#ffaaaa" intensity={1.2} distance={3.2} decay={2.0} />
          )}
        </group>
      )}

      {type === "scroll" && (
        <group rotation={[0, 0, 0.3]}>
          {/* Left scroll roller */}
          <mesh castShadow position={[-0.16, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.035, 0.035, 0.22, 10]} />
            <meshStandardMaterial color="#6b3a1f" roughness={0.55} metalness={0.2} />
          </mesh>
          {/* Right scroll roller */}
          <mesh castShadow position={[0.16, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.035, 0.035, 0.22, 10]} />
            <meshStandardMaterial color="#6b3a1f" roughness={0.55} metalness={0.2} />
          </mesh>
          {/* Scroll paper body */}
          <mesh castShadow position={[0, 0, 0]}>
            <boxGeometry args={[0.32, 0.2, 0.018]} />
            <meshStandardMaterial color="#d2b48c" roughness={0.85} />
          </mesh>
          {/* Rune marking on scroll */}
          <mesh position={[0, 0.02, 0.01]}>
            <boxGeometry args={[0.2, 0.12, 0.002]} />
            <meshStandardMaterial color="#2c1a0e" roughness={0.95} emissive="#4a2800" emissiveIntensity={0.4} />
          </mesh>
          {!collected && (
            <pointLight position={[0, 0.15, 0]} color="#ffe5b4" intensity={1.1} distance={3.0} decay={2.0} />
          )}
        </group>
      )}
    </group>
  );
}

/* ─── HEALTH PICKUP JARS (AUSHADHI POTS) ────────────────────────────── */
export function HealthPickup({ pickup, collected, nearPlayer }) {
  const groupRef = useRef(null);

  useFrame(({ clock }) => {
    if (!groupRef.current || collected) return;
    const t = clock.getElapsedTime();
    groupRef.current.position.y = 0.08 + Math.sin(t * 2.5) * 0.03;
    groupRef.current.rotation.y = t * 0.8;
  });

  if (collected) return null;

  return (
    <group position={pickup.position}>
      <group ref={groupRef}>
        {/* Pot Base */}
        <mesh position={[0, -0.05, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.16, 0.22, 10]} />
          <meshStandardMaterial color="#8b5a2b" roughness={0.9} />
        </mesh>
        {/* Neck */}
        <mesh position={[0, 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 0.05, 10]} />
          <meshStandardMaterial color="#704214" roughness={0.8} />
        </mesh>
        {/* Rim */}
        <mesh position={[0, 0.12, 0]} castShadow>
          <torusGeometry args={[0.1, 0.02, 8, 16]} />
          <meshStandardMaterial color="#8b5a2b" roughness={0.8} />
        </mesh>
        {/* Herbs */}
        <mesh position={[0, 0.13, 0]} rotation={[0.4, 0.5, 0]}>
          <boxGeometry args={[0.06, 0.14, 0.01]} />
          <meshStandardMaterial color="#2e8b57" roughness={0.9} emissive="#1b4d3e" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, 0.13, 0]} rotation={[0.4, -0.9, 0.2]}>
          <boxGeometry args={[0.05, 0.12, 0.01]} />
          <meshStandardMaterial color="#3cb371" roughness={0.9} emissive="#1b4d3e" emissiveIntensity={0.5} />
        </mesh>
        
        {/* Glowing health light */}
        <pointLight color="#55ff55" intensity={1.5} distance={3.0} decay={2.0} position={[0, 0.2, 0]} />

        {nearPlayer && (
          <mesh position={[0, -0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.4, 0.46, 32]} />
            <meshStandardMaterial color="#44ff44" emissive="#22cc22" emissiveIntensity={1.5} transparent opacity={0.6} />
          </mesh>
        )}
      </group>
    </group>
  );
}

/* ─── LAMP OIL FLASK (FUEL REPLENISHMENT PICKUP) ────────────────────── */
export function LampOilPickup({ pickup, collected, nearPlayer }) {
  const groupRef = useRef(null);
  const lightRef = useRef(null);

  useFrame(({ clock }) => {
    if (!groupRef.current || collected) return;
    const t = clock.getElapsedTime();
    groupRef.current.position.y = 0.1 + Math.sin(t * 2.6 + pickup.id * 0.7) * 0.038;
    groupRef.current.rotation.y = t * 1.1;
    // Flicker the inner glow
    if (lightRef.current) {
      lightRef.current.intensity = 2.2 + Math.sin(t * 8.5) * 0.4 + Math.sin(t * 19.3) * 0.2;
    }
  });

  if (collected) return null;

  return (
    <group position={pickup.position}>
      <group ref={groupRef}>
        {/* Flask glass body */}
        <mesh castShadow position={[0, 0, 0]}>
          <sphereGeometry args={[0.1, 14, 14]} />
          <meshStandardMaterial
            color="#c47a00"
            roughness={0.08}
            metalness={0.05}
            transparent
            opacity={0.78}
          />
        </mesh>
        {/* Inner oil shimmer (emissive core so it glows through the glass) */}
        <mesh position={[0, -0.01, 0]}>
          <sphereGeometry args={[0.076, 10, 10]} />
          <meshStandardMaterial
            color="#ff9900"
            emissive="#ff6000"
            emissiveIntensity={2.2}
            transparent
            opacity={0.65}
          />
        </mesh>
        {/* Neck */}
        <mesh castShadow position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.034, 0.058, 0.11, 8]} />
          <meshStandardMaterial color="#9a5e00" roughness={0.15} transparent opacity={0.82} />
        </mesh>
        {/* Cork stopper */}
        <mesh castShadow position={[0, 0.195, 0]}>
          <cylinderGeometry args={[0.037, 0.037, 0.04, 8]} />
          <meshStandardMaterial color="#5c3310" roughness={0.82} />
        </mesh>
        {/* Warm glow light — intensity animated in useFrame */}
        <pointLight ref={lightRef} color="#ffaa33" intensity={2.2} distance={5.0} decay={2.2} />
        {/* Pickup proximity ring */}
        {nearPlayer && (
          <mesh position={[0, -0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.42, 0.49, 32]} />
            <meshStandardMaterial
              color="#ffaa33"
              emissive="#ff6600"
              emissiveIntensity={1.8}
              transparent
              opacity={0.55}
            />
          </mesh>

          
        )}

        
      </group>
    </group>
  );
}

/* ─── HAND-HELD PLAYER LANTERN WITH FIRE GLOW ─────────────────────── */
export function PlayerHandLamp({ fuel = 1.0 }) {
  const lightRef = useRef(null);
  const flameMeshRef = useRef(null);

  useFrame((state) => {
    if (!lightRef.current || !flameMeshRef.current) return;
    
    const t = state.clock.getElapsedTime();

    // 1. Organic Fire Flicker Math (Rapid wave + random noise)
    const baseFlicker = Math.sin(t * 16.0) * 0.2 + Math.sin(t * 31.4) * 0.1;
    const randomNoise = (Math.random() - 0.5) * 0.08;
    
    // 2. Scale brightness down naturally as fuel drops
    if (fuel > 0) {
      // Light brightness scales with fuel + organic flicker variance
      lightRef.current.intensity = (fuel * 2.5) + baseFlicker + randomNoise;
      lightRef.current.distance = 4.0 + (fuel * 6.0); // Light cuts short when dim
      
      // Keep the physical inner flame mesh fluctuating in heat glow
      flameMeshRef.current.material.emissiveIntensity = 3.0 + baseFlicker * 1.5;
    } else {
      // Out of fuel = complete darkness
      lightRef.current.intensity = 0;
      flameMeshRef.current.material.emissiveIntensity = 0;
    }
  });

  return (
    <group>
      {/* Lantern Base structure */}
      <mesh position={[0, -0.15, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 0.05, 8]} />
        <meshStandardMaterial color="#3a2010" roughness={0.6} metalness={0.4} />
      </mesh>

      {/* Main Glass Housing */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.2, 8]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.25} roughness={0.1} />
      </mesh>

      {/* VISUAL FIRE GLOW SOURCE (The burning flame inside) */}
      <mesh ref={flameMeshRef} position={[0, -0.02, 0]}>
        <coneGeometry args={[0.035, 0.09, 8]} />
        <meshStandardMaterial
          color="#ffaa44"
          emissive="#ff4500"
          emissiveIntensity={3.5}
        />
      </mesh>

      {/* Lantern Top Cap */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <coneGeometry args={[0.09, 0.06, 8]} />
        <meshStandardMaterial color="#3a2010" roughness={0.6} metalness={0.4} />
      </mesh>

      {/* ACTUAL DYNAMIC LIGHT CASTING SOURCE */}
      <pointLight
        ref={lightRef}
        color="#ffa634" 
        decay={1.8}
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
    </group>
  );
}
