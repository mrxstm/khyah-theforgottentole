import { Canvas } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { NarrativeScreen } from "./components/Narrative.jsx";

// Constant configurations
import {
  FUEL_MAX,
  LEVEL_CONFIGS,
  LEVEL_1_ITEMS,
  LEVEL_2_ITEMS,
  LEVEL_3_ITEMS,
  HEALTH_PICKUPS,
  LAMP_OIL_PICKUPS,
} from "./constants.js";

// Custom synthesized audio engine hook
import { useHorrorAudio } from "./hooks/useHorrorAudio.js";

// Modular 3D scene environment components
import {
  SceneLights,
  BrickFloor,
  CourtyardWalls,
  House,
} from "./components/ThreeWorld.jsx";

// Modular 3D items, altars, and pickups
import {
  PickupLantern,
  Shrine,
  NewariTemple,
  Altar,
  CulturalItem,
  HealthPickup,
  LampOilPickup,
} from "./components/Collectibles.jsx";

// Modular characters (Khyaa, held lantern, player light)
import {
  Khyaa,
  RitualMonsters,
  HeldLantern,
  PlayerLight,
} from "./components/Characters.jsx";

// First-person physics, movement, and camera control
import { FirstPersonController } from "./components/FirstPersonController.jsx";

// Non-visual gameplay loop director
import { GameDirector } from "./components/GameDirector.jsx";

// Immersive HTML HUD panels and screen overlays
import {
  Hud,
  PauseMenu,
  GameOverScreen,
  StatsScreen,
  AchievementPopup,
  Overlay,
} from "./components/UI.jsx";
import { clamp } from "three/src/math/MathUtils.js";

/* ─── CENTRAL GAME SCENE ────────────────────────────────────────────── */
function GameScene({
  level,
  isPaused,
  interactionPrompt,
  phase,
  phaseRef,
  fuelRef,
  playerRef,
  collected,
  collectedRef,
  collectedCountRef,
  collectedHealth,
  collectedHealthRef,
  collectedLampOil,
  collectedLampOilRef,
  hasLantern,
  hasLanternRef,
  damageShakeTrigger,
  onFuelChange,
  onFuelLow,
  onFuelEmpty,
  onPickupLantern,
  onCollectLamp,
  onCollectHealth,
  onCollectLampOil,
  onStartRitual,
  onAttack,
  onThreat,
  onRitualProgress,
  onRitualComplete,
  playPulse,
  playFootstep,
  onPromptChange,
  onPauseGame,
}) {
  const ritual = phase === "ritual";
  const nearPickup = !hasLantern && interactionPrompt === "Press E to Grab Lamp";

  return (
    <Canvas
      className="game-canvas"
      shadows
      camera={{ fov: 72, near: 0.08, far: 80, position: LEVEL_CONFIGS[level].startPosition }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <color attach="background" args={["#020101"]} />
      <Suspense fallback={null}>
        <SceneLights phase={phase} />
        <PlayerLight phaseRef={phaseRef} fuelRef={fuelRef} hasLanternRef={hasLanternRef} isPaused={isPaused} />
        <BrickFloor level={level} />
        <HeldLantern hasLantern={hasLantern} fuelRef={fuelRef} isPaused={isPaused} />
        <CourtyardWalls level={level} />
        
        {LEVEL_CONFIGS[level].houses.map((house, idx) => (
          <House key={`${level}-${idx}-${house.position[0]}-${house.position[2]}`} house={house} />
        ))}

        {/* Level 1 Specific Entities */}
        {level === 1 && (
          <>
            <Shrine phase={phase} collectedCount={collected.length} />
            {LEVEL_1_ITEMS.map((item) => (
              <CulturalItem
                key={item.id}
                id={item.id}
                type={item.type}
                position={item.position}
                collected={collected.includes(item.id)}
                ritual={ritual}
                altarPosition={LEVEL_CONFIGS[1].shrinePosition}
              />
            ))}
            <PickupLantern visible={!hasLantern} nearPlayer={nearPickup} position={LEVEL_CONFIGS[1].pickupLanternPosition} />
            <Khyaa
              id={0}
              level={level}
              phaseRef={phaseRef}
              playerRef={playerRef}
              fuelRef={fuelRef}
              onAttack={onAttack}
              onThreat={onThreat}
              patrolOrigin={[-12.4, 0, -11.8]}
              patrolRadius={0}
              detectionRange={100}
              isPaused={isPaused}
            />
          </>
        )}

        {/* Level 2 Specific Entities */}
        {level === 2 && (
          <>
            <NewariTemple doorOpen={false} />
            <Altar phase={phase} collectedCount={collected.length} />
            {LEVEL_2_ITEMS.map((item) => (
              <CulturalItem
                key={item.id}
                id={item.id}
                type={item.type}
                position={item.position}
                collected={collected.includes(item.id)}
                ritual={ritual}
                altarPosition={LEVEL_CONFIGS[2].shrinePosition}
              />
            ))}
            <PickupLantern visible={!hasLantern} nearPlayer={nearPickup} position={LEVEL_CONFIGS[2].pickupLanternPosition} />
            <Khyaa
              id={0}
              level={level}
              phaseRef={phaseRef}
              playerRef={playerRef}
              fuelRef={fuelRef}
              onAttack={onAttack}
              onThreat={onThreat}
              patrolOrigin={[-14.0, 0, -6.0]}
              patrolRadius={5.0}
              detectionRange={22.0}
              isPaused={isPaused}
            />
            <Khyaa
              id={1}
              level={level}
              phaseRef={phaseRef}
              playerRef={playerRef}
              fuelRef={fuelRef}
              onAttack={onAttack}
              onThreat={onThreat}
              patrolOrigin={[4.0, 0, 14.0]}
              patrolRadius={6.0}
              detectionRange={22.0}
              isPaused={isPaused}
            />
          </>
        )}

        {/* Level 3 Specific Entities */}
        {level === 3 && (
          <>
            <NewariTemple doorOpen={false} />
            <Altar phase={phase} collectedCount={collected.length} position={LEVEL_CONFIGS[3].shrinePosition} />
            {LEVEL_3_ITEMS.map((item) => (
              <group key={`lvl3-pedestal-${item.id}`} position={[item.position[0], 0.0, item.position[2]]}>
                <mesh castShadow receiveShadow>
                  <cylinderGeometry args={[0.44, 0.5, 0.18, 12]} />
                  <meshStandardMaterial color="#3a241d" roughness={0.92} />
                </mesh>
                <mesh position={[0, 0.12, 0]} castShadow>
                  <cylinderGeometry args={[0.34, 0.4, 0.09, 12]} />
                  <meshStandardMaterial color="#5a3426" roughness={0.88} />
                </mesh>
                {!collected.includes(item.id) && (
                  <pointLight position={[0, 0.62, 0]} color="#ff7a32" intensity={1.3} distance={3.6} decay={2.2} />
                )}
              </group>
            ))}
            {LEVEL_3_ITEMS.map((item) => (
              <CulturalItem
                key={item.id}
                id={item.id}
                type={item.type}
                position={item.position}
                collected={collected.includes(item.id)}
                ritual={ritual}
                altarPosition={LEVEL_CONFIGS[3].shrinePosition}
              />
            ))}
            <PickupLantern visible={!hasLantern} nearPlayer={nearPickup} position={LEVEL_CONFIGS[3].pickupLanternPosition} />
            <Khyaa
              id={0}
              level={level}
              phaseRef={phaseRef}
              playerRef={playerRef}
              fuelRef={fuelRef}
              onAttack={onAttack}
              onThreat={onThreat}
              patrolOrigin={[-14.0, 0, -11.5]}
              patrolRadius={7.4}
              detectionRange={28.0}
              isPaused={isPaused}
            />
            <Khyaa
              id={1}
              level={level}
              phaseRef={phaseRef}
              playerRef={playerRef}
              fuelRef={fuelRef}
              onAttack={onAttack}
              onThreat={onThreat}
              patrolOrigin={[14.0, 0, -11.0]}
              patrolRadius={7.2}
              detectionRange={28.0}
              isPaused={isPaused}
            />
            <Khyaa
              id={2}
              level={level}
              phaseRef={phaseRef}
              playerRef={playerRef}
              fuelRef={fuelRef}
              onAttack={onAttack}
              onThreat={onThreat}
              patrolOrigin={[0.0, 0, 6.5]}
              patrolRadius={8.6}
              detectionRange={30.0}
              isPaused={isPaused}
            />
          </>
        )}

        {/* Health pickups for both levels */}
        {(HEALTH_PICKUPS[level] || []).map((pickup) => {
          const isCollected = collectedHealth.includes(pickup.id);
          const isNear = interactionPrompt === `Press E to Collect Ayurvedic Herbs`;
          return (
            <HealthPickup
              key={pickup.id}
              pickup={pickup}
              collected={isCollected}
              nearPlayer={!isCollected && isNear}
            />
          );
        })}

        {/* Lamp Oil flasks — fuel replenishment, both levels */}
        {(LAMP_OIL_PICKUPS[level] || []).map((pickup) => {
          const isCollected = collectedLampOil.includes(pickup.id);
          const isNear = interactionPrompt === "Press E to Collect Lamp Oil";
          return (
            <LampOilPickup
              key={pickup.id}
              pickup={pickup}
              collected={isCollected}
              nearPlayer={!isCollected && isNear}
            />
          );
        })}

        <RitualMonsters phase={phase} playerRef={playerRef} />
        
        <FirstPersonController
          level={level}
          isPaused={isPaused}
          phaseRef={phaseRef}
          playerRef={playerRef}
          collectedRef={collectedRef}
          collectedCountRef={collectedCountRef}
          collectedHealthRef={collectedHealthRef}
          collectedLampOilRef={collectedLampOilRef}
          hasLanternRef={hasLanternRef}
          damageShakeTrigger={damageShakeTrigger}
          onPickupLantern={onPickupLantern}
          onCollectLamp={onCollectLamp}
          onCollectHealth={onCollectHealth}
          onCollectLampOil={onCollectLampOil}
          onStartRitual={onStartRitual}
          onPromptChange={onPromptChange}
          onPauseGame={onPauseGame}
          playFootstep={playFootstep}
        />
        <GameDirector
          isPaused={isPaused}
          phaseRef={phaseRef}
          fuelRef={fuelRef}
          hasLanternRef={hasLanternRef}
          onFuelChange={onFuelChange}
          onFuelLow={onFuelLow}
          onFuelEmpty={onFuelEmpty}
          onRitualProgress={onRitualProgress}
          onRitualComplete={onRitualComplete}
          playPulse={playPulse}
          timeElapsedRef={onRitualProgress.timeElapsedRef} // reference pointer
        />
      </Suspense>
    </Canvas>
  );
}

/* ─── APP CONTROLLER ────────────────────────────────────────────────── */
export default function App() {
  const [phase, setPhase] = useState("menu");
  const [level, setLevel] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [hasLantern, setHasLantern] = useState(false);
  const [collected, setCollected] = useState([]);
  const [collectedHealth, setCollectedHealth] = useState([]);
  const [collectedLampOil, setCollectedLampOil] = useState([]);
  const [fuel, setFuel] = useState(FUEL_MAX);
  const [ritualProgress, setRitualProgress] = useState(0);
  const [message, setMessage] = useState("The bahal waits in silence.");
  const [threat, setThreat] = useState(0);
  const [gameKey, setGameKey] = useState(0);
  const [interactionPrompt, setInteractionPrompt] = useState(null);

  // Health and attack trackers
  const [health, setHealth] = useState(100);
  const [attacksSurvived, setAttacksSurvived] = useState(0);
  const [damageShakeTrigger, setDamageShakeTrigger] = useState(0);

  // Stats and Achievements state
  const [activeAchievement, setActiveAchievement] = useState(null);
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);
  const [timeTaken, setTimeTaken] = useState(0);
  const [rating, setRating] = useState("C");
  const [templeDoorOpen, setTempleDoorOpen] = useState(false);

  const phaseRef = useRef(phase);
  const fuelRef = useRef(FUEL_MAX);
  const hasLanternRef = useRef(false);
  const isPausedRef = useRef(false);
  const playerRef = useRef(new THREE.Vector3(...LEVEL_CONFIGS[1].startPosition));
  const collectedRef = useRef(new Set());
  const collectedCountRef = useRef(0);
  const collectedHealthRef = useRef(new Set());
  const collectedLampOilRef = useRef(new Set());
  const timeElapsedRef = useRef(0);
  const ghostThreatsRef = useRef({});
  const lastThreatFlushRef = useRef(0);

  const {
    setMusicMode,
    playScream,
    playPulse,
    playFootstep,
    playAchievement,
    playFinal,
    playLanternPickup,
    playPickup,
    playHealing,
    playDeath,
    playGhostAttack,
    playGhostGrowl,
    unlock,
  } = useHorrorAudio();

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { collectedCountRef.current = collected.length; }, [collected.length]);
  useEffect(() => { isPausedRef.current = isPaused; }, [isPaused]);

  // Adjust audio music mode reactively based on game state
  useEffect(() => {
    if (phase === "menu") {
      setMusicMode("menu");
    } else if (phase === "story") {
      setMusicMode("menu");
    } else if (phase === "lost") {
      setMusicMode("menu");
    } else if (phase === "won") {
      setMusicMode("menu");
    } else if (phase === "ritual") {
      setMusicMode("ritual");
    } else if (phase === "hunt") {
      // Set to chase if threat is high, else exploration ambient
      if (threat > 0.45) {
        setMusicMode("chase");
      } else {
        setMusicMode("ambient");
      }
    }
  }, [phase, threat, setMusicMode]);

  useEffect(() => {
    if (phase !== "ritual" || isPaused) return;
    setMessage("The ritual has started. The temple walls are screaming.");
    playScream();
    const interval = window.setInterval(() => {
      if (isPausedRef.current) return;
      playScream();
      setMessage((cur) => cur.includes("screaming") ? "The Khyaa is inside the light." : "The ritual has started. The temple walls are screaming.");
    }, 3600);
    return () => window.clearInterval(interval);
  }, [phase, isPaused, playScream]);

  // Expose timeElapsedRef through progress callback pointer
  const onRitualProgress = useCallback((val) => {
    setRitualProgress(val);
  }, []);
  onRitualProgress.timeElapsedRef = timeElapsedRef;

  const unlockAchievement = useCallback((id) => {
    const list = [
      { id: "first_ritual", name: "First Ritual", desc: "Complete Level 1" },
      { id: "temple_guardian", name: "Temple Guardian", desc: "Complete Level 2" },
      { id: "survivor", name: "Survivor", desc: "Finish any level without taking damage" },
      { id: "lamp_master", name: "Lamp Master", desc: "Finish with more than 80% lamp fuel" },
      { id: "speed_runner", name: "Speed Runner", desc: "Finish Level 1 in under 60s or Level 2 in under 120s" },
      { id: "collector", name: "Collector", desc: "Find all optional items in a level" }
    ];
    const ach = list.find(a => a.id === id);
    if (!ach) return;

    const saved = localStorage.getItem(`ach_unlocked_${id}`);
    if (saved) return; // already unlocked historically

    localStorage.setItem(`ach_unlocked_${id}`, "true");
    setActiveAchievement(ach);
    setUnlockedAchievements((prev) => {
      if (prev.some((a) => a.id === id)) return prev;
      return [...prev, ach];
    });
    playAchievement();
  }, [playAchievement]);

  const calculateRating = (time, healthVal, fuelVal) => {
    if (level === 1) {
      if (time < 60 && healthVal >= 80 && fuelVal >= 75) return "S";
      if (time < 90 && healthVal >= 50) return "A";
      if (time < 150) return "B";
      return "C";
    } else {
      if (time < 120 && healthVal >= 80 && fuelVal >= 75) return "S";
      if (time < 180 && healthVal >= 50) return "A";
      if (time < 280) return "B";
      return "C";
    }
  };

  const resetGame = useCallback((levelId = level) => {
    collectedRef.current = new Set();
    collectedCountRef.current = 0;
    collectedHealthRef.current = new Set();
    collectedLampOilRef.current = new Set();
    fuelRef.current = FUEL_MAX;
    hasLanternRef.current = false;
    timeElapsedRef.current = 0;

    playerRef.current.set(...LEVEL_CONFIGS[levelId].startPosition);
    setHealth(100);
    setCollectedHealth([]);
    setCollectedLampOil([]);
    setAttacksSurvived(0);
    setHasLantern(false);
    setCollected([]);
    setFuel(FUEL_MAX);
    setRitualProgress(0);
    setThreat(0);
    ghostThreatsRef.current = {};
    lastThreatFlushRef.current = 0;
    setUnlockedAchievements([]);
    setMessage(LEVEL_CONFIGS[levelId].introMessage);
    setInteractionPrompt(null);
    setIsPaused(false);
    setGameKey((k) => k + 1);
  }, [level]);

  const startGame = useCallback(() => {
    unlock();
    setLevel(1);
    resetGame(1);
    setPhase("hunt");
  }, [unlock, resetGame]);

  // Called when the player clicks "Begin The Night" on the main menu.
  // Routes through the pre-game narrative slideshow instead of jumping
  // straight into gameplay. The narrative screen itself calls startGame()
  // once the player finishes (or skips) the slides.
  const beginNarrative = useCallback(() => {
    unlock();
    setPhase("story");
  }, [unlock]);

  const restartGame = useCallback(() => {
    unlock();
    resetGame();
    setPhase("hunt");
  }, [unlock, resetGame]);

  const continueToLevel2 = useCallback(() => {
    unlock();
    setLevel(2);
    resetGame(2);
    setPhase("hunt");
  }, [unlock, resetGame]);

  const continueToLevel3 = useCallback(() => {
    unlock();
    setLevel(3);
    resetGame(3);
    setPhase("hunt");
  }, [unlock, resetGame]);

  const resumeGame = useCallback(() => {
    setIsPaused(false);
    const canvas = document.querySelector(".game-canvas");
    if (canvas) {
      canvas.click();
    }
  }, []);

  const returnToMainMenu = useCallback(() => {
    setLevel(1);
    resetGame(1);
    setPhase("menu");
    setIsPaused(false);
  }, [resetGame]);

  const pickupLantern = useCallback(() => {
    if (hasLanternRef.current) return;
    hasLanternRef.current = true;
    fuelRef.current = FUEL_MAX;
    setHasLantern(true);
    setFuel(FUEL_MAX);
    playLanternPickup();
    setMessage(LEVEL_CONFIGS[level].pickupMessage);
  }, [playLanternPickup, level]);

  const collectLamp = useCallback((id) => {
    if (collectedRef.current.has(id) || phaseRef.current !== "hunt") return;
    collectedRef.current.add(id);
    const nextCount = collectedRef.current.size;
    collectedCountRef.current = nextCount;
    setCollected(Array.from(collectedRef.current));
    playPickup();
    
    const maxItems = LEVEL_CONFIGS[level].maxItems;
    if (level === 1) {
      const itemNames = ["Sacred Bell", "Ritual Offering Plate", "Incense Burner"];
      if (nextCount === maxItems) {
        setMessage("All sacred items are gathered. The shrine is ready for the ritual.");
      } else {
        setMessage(`Found ${itemNames[id]}. ${nextCount} / 3 sacred items collected.`);
      }
    } else {
      if (level === 2) {
        if (nextCount === maxItems) {
          setMessage("All cultural artifacts collected. Perform the ritual at the temple altar.");
        } else {
          const itemNames = ["Sacred Bell", "Prayer Beads", "Ancient Scroll", "Ritual Vajra"];
          setMessage(`Found ${itemNames[id] ?? "Cultural Artifact"}. ${nextCount} / 4 artifacts collected.`);
        }
      } else {
        if (nextCount === maxItems) {
          setMessage("All final relics collected. Return to the mandir altar and begin the last ritual.");
        } else {
          const itemNames = ["Iron Temple Key", "Buried Prayer Beads", "Ancient Seal Scroll", "Skull Oil Lamp"];
          setMessage(`Recovered ${itemNames[id] ?? "Final Relic"}. ${nextCount} / 4 relics collected.`);
        }
      }
    }
  }, [playPickup, level]);

  const collectHealth = useCallback((id, amount) => {
    if (collectedHealthRef.current.has(id)) return;
    collectedHealthRef.current.add(id);
    setCollectedHealth(Array.from(collectedHealthRef.current));
    setHealth((prev) => Math.min(100, prev + amount));
    playHealing();
    setMessage(`+${amount} Health from Ayurvedic Herbs.`);
  }, [playHealing]);

  // Lamp Oil: refills lantern fuel, does NOT add to quest item count
  const collectLampOil = useCallback((id, amount) => {
    if (collectedLampOilRef.current.has(id)) return;
    collectedLampOilRef.current.add(id);
    setCollectedLampOil(Array.from(collectedLampOilRef.current));
    // Write directly to ref so PlayerLight sees it next frame
    fuelRef.current = Math.min(FUEL_MAX, fuelRef.current + amount);
    // Push to HUD immediately (don't wait for GameDirector's next tick)
    setFuel(Math.round(fuelRef.current));
    playPickup();
    setMessage(`+${amount}% Lamp Oil poured. Lantern refuelled!`);
  }, [playPickup]);

  const startRitual = useCallback(() => {
    if (phaseRef.current !== "hunt" || collectedCountRef.current !== LEVEL_CONFIGS[level].maxItems) return;
    setPhase("ritual");
    setRitualProgress(0);
    setThreat(1);
    playPulse();
  }, [playPulse, level]);

  const lose = useCallback(() => {
    if (phaseRef.current === "lost" || phaseRef.current === "won") return;
    phaseRef.current = "lost";
    setPhase("lost");
    setThreat(1);
    setMessage("The Khyaa has taken the courtyard.");
    playDeath();
  }, [playDeath]);

  const completeRitual = useCallback(() => {
    if (phaseRef.current !== "ritual") return;
    phaseRef.current = "won";
    setPhase("won");
    setRitualProgress(100);
    playFinal(true);

    // Save end stats
    const rawTime = timeElapsedRef.current;
    setTimeTaken(rawTime);
    
    const healthVal = health;
    const fuelVal = Math.round(fuelRef.current);
    
    // Evaluate Achievements
    if (level === 1) {
      unlockAchievement("first_ritual");
    } else if (level === 2) {
      unlockAchievement("temple_guardian");
    }
    
    if (attacksSurvived === 0) {
      unlockAchievement("survivor");
    }
    
    if (fuelVal >= 80) {
      unlockAchievement("lamp_master");
    }
    
    const speedLimit = level === 1 ? 60 : 120;
    if (rawTime < speedLimit) {
      unlockAchievement("speed_runner");
    }
    
    unlockAchievement("collector");

    // Compute rating
    const finalRating = calculateRating(rawTime, healthVal, fuelVal);
    setRating(finalRating);
    setMessage(
      level === 1
        ? "The sacred items have sealed the night."
        : level === 2
          ? "The artifacts have sealed the temple."
          : "The final relics have sealed the mandir grounds."
    );
  }, [playFinal, level, health, attacksSurvived, unlockAchievement]);

  const handleGhostAttack = useCallback((damage) => {
    if (phaseRef.current !== "hunt" && phaseRef.current !== "ritual") return;
    setHealth((prev) => {
      const next = Math.max(0, prev - damage);
      if (next <= 0) {
        lose();
      }
      return next;
    });
    setDamageShakeTrigger((prev) => prev + 1);
    setAttacksSurvived((prev) => prev + 1);
    playGhostAttack();
    setMessage("The Khyaa attacked you! Find healing herbs!");
  }, [playGhostAttack, lose]);

  const updateThreat = useCallback((distance, ghostId) => {
    const tVal = clamp(1 - distance / 13, 0, 1);
    const prev = ghostThreatsRef.current[ghostId] ?? -1;
    if (Math.abs(prev - tVal) < 0.03) return;

    ghostThreatsRef.current[ghostId] = tVal;
    const now = performance.now();
    if (now - lastThreatFlushRef.current > 100) {
      lastThreatFlushRef.current = now;
      let maxT = 0;
      for (const val of Object.values(ghostThreatsRef.current)) {
        if (val > maxT) maxT = val;
      }
      setThreat((current) => (Math.abs(current - maxT) < 0.03 ? current : maxT));
    }

    // Trigger growl sound if threat increases and is nearby
    if (tVal > 0.65 && Math.random() < 0.04) {
      playGhostGrowl();
    }
  }, [playGhostGrowl]);

  return (
    <main className="game-shell">
      <GameScene
        key={gameKey}
        level={level}
        isPaused={isPaused}
        interactionPrompt={interactionPrompt}
        phase={phase}
        phaseRef={phaseRef}
        fuelRef={fuelRef}
        playerRef={playerRef}
        collected={collected}
        collectedRef={collectedRef}
        collectedCountRef={collectedCountRef}
        collectedHealth={collectedHealth}
        collectedHealthRef={collectedHealthRef}
        collectedLampOil={collectedLampOil}
        collectedLampOilRef={collectedLampOilRef}
        hasLantern={hasLantern}
        hasLanternRef={hasLanternRef}
        damageShakeTrigger={damageShakeTrigger}
        onFuelChange={setFuel}
        onFuelLow={() => { if (phaseRef.current === "hunt") setMessage("Fuel is getting low. Find a lamp fast."); }}
        onFuelEmpty={() => { if (phaseRef.current === "hunt") setMessage("The lantern is dry. The dark is eating the path."); }}
        onPickupLantern={pickupLantern}
        onCollectLamp={collectLamp}
        onCollectHealth={collectHealth}
        onCollectLampOil={collectLampOil}
        onStartRitual={startRitual}
        onAttack={handleGhostAttack}
        onCaught={lose}
        onThreat={updateThreat}
        onRitualProgress={onRitualProgress}
        onRitualComplete={completeRitual}
        playPulse={playPulse}
        playFootstep={playFootstep}
        onPromptChange={setInteractionPrompt}
        onPauseGame={setIsPaused}
      />
      <Hud
        phase={phase}
        level={level}
        hasLantern={hasLantern}
        collectedCount={collected.length}
        collectedItems={collected}
        health={health}
        fuel={fuel}
        ritualProgress={ritualProgress}
        message={message}
        threat={threat}
        interactionPrompt={interactionPrompt}
      />
      <Overlay
        phase={phase}
        onStart={beginNarrative}
      />
      {phase === "story" && (
        <NarrativeScreen onComplete={startGame} />
      )}
      {isPaused && (
        <PauseMenu
          onResume={resumeGame}
          onRestart={restartGame}
          onMainMenu={returnToMainMenu}
        />
      )}
      {phase === "lost" && (
        <GameOverScreen
          onRestart={restartGame}
          onMainMenu={returnToMainMenu}
        />
      )}
      {phase === "won" && (
        <StatsScreen
          level={level}
          timeTaken={timeTaken}
          fuelRemaining={fuel}
          healthRemaining={health}
          itemsCount={collected.length}
          attacksSurvived={attacksSurvived}
          unlockedAchievements={unlockedAchievements}
          rating={rating}
          onContinue={level === 1 ? continueToLevel2 : continueToLevel3}
          onRestartGame={startGame}
        />
      )}
      <AchievementPopup achievement={activeAchievement} />
    </main>
  );
}