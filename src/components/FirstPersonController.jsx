import { PointerLockControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { HEALTH_PICKUPS, LAMP_OIL_PICKUPS, LEVEL_1_ITEMS, LEVEL_2_ITEMS, LEVEL_3_ITEMS, LEVEL_CONFIGS } from "../constants.js";

function flatDistance(a, b) {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dz * dz);
}

function getBlockers(levelId) {
  const config = LEVEL_CONFIGS[levelId];
  return config.houses.map((house) => ({
    x:          house.position[0],
    z:          house.position[2],
    w:          house.size[0],
    d:          house.size[2],
    enterable:  house.enterable ?? false,
    face:       house.face,
  }));
}

function isBlocked(x, z, levelId) {
  const config = LEVEL_CONFIGS[levelId];
  if (Math.abs(x) > config.mapLimit - 0.65 || Math.abs(z) > config.mapLimit - 0.65) return true;

  if (levelId === 2) {
    // NewariTemple solid core block
    if (x > -2.5 && x < 2.5 && z > -18.5 && z < -13.5) return true;
  }

  const WALL_T   = 0.65; // wall thickness (metres)
  const DOOR_H   = 0.9;  // half-width of doorway opening
  const PAD      = 0.55; // collision padding around bounding box

  return getBlockers(levelId).some((block) => {
    const halfW = block.w / 2 + PAD;
    const halfD = block.d / 2 + PAD;

    // Quick reject: outside bounding box entirely
    if (x <= block.x - halfW || x >= block.x + halfW) return false;
    if (z <= block.z - halfD || z >= block.z + halfD) return false;

    // ── Enterable house: walls are solid, interior + doorway are passable ──
    if (block.enterable) {
      const iHalfW = block.w / 2 - WALL_T; // inner (room) half-extents
      const iHalfD = block.d / 2 - WALL_T;

      // Inside the room interior → always passable
      if (x > block.x - iHalfW && x < block.x + iHalfW &&
          z > block.z - iHalfD && z < block.z + iHalfD) {
        return false;
      }

      // Check doorway strip on the face wall
      if (block.face === "east") {
        // Door cut in the east wall (+x side)
        if (x > block.x + iHalfW && z > block.z - DOOR_H && z < block.z + DOOR_H) return false;
      } else if (block.face === "west") {
        // Door cut in the west wall (-x side)
        if (x < block.x - iHalfW && z > block.z - DOOR_H && z < block.z + DOOR_H) return false;
      } else if (block.face === "north") {
        if (z < block.z - iHalfD && x > block.x - DOOR_H && x < block.x + DOOR_H) return false;
      } else if (block.face === "south") {
        if (z > block.z + iHalfD && x > block.x - DOOR_H && x < block.x + DOOR_H) return false;
      }
      // Otherwise: wall segment → blocked
      return true;
    }

    // ── Solid (non-enterable) house: entire bounding box is blocked ─────────
    return true;
  });
}

function getGroundOffset(levelId, x, z) {
  if (levelId !== 3) return 0;
  void x;
  void z;
  return 0;
}

export function FirstPersonController({
  level,
  isPaused,
  phaseRef,
  playerRef,
  collectedRef,
  collectedCountRef,
  collectedHealthRef, // Set of collected health pickup IDs
  collectedLampOilRef, // Set of collected lamp oil flask IDs
  hasLanternRef,
  damageShakeTrigger, // Incrementing number to trigger shake
  onPickupLantern,
  onCollectLamp,
  onCollectHealth, // onCollectHealth(id, amount)
  onCollectLampOil, // onCollectLampOil(id, amount) — refills fuel
  onStartRitual,
  onPromptChange,
  onPauseGame,
  playFootstep, // audio footstep play callback
}) {
  const { camera } = useThree();
  const keys = useRef({});
  const velocity = useMemo(() => new THREE.Vector3(), []);
  const forward = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const nextPosition = useMemo(() => new THREE.Vector3(), []);
  const flatPlayer = useMemo(() => new THREE.Vector3(), []);
  const wasLocked = useRef(false);

  const currentConfig = LEVEL_CONFIGS[level];
  const pickupLanternPos = useMemo(() => new THREE.Vector3(...currentConfig.pickupLanternPosition), [currentConfig.pickupLanternPosition]);
  const startPos = currentConfig.startPosition;
  const spawnX = startPos[0];
  const spawnY = startPos[1];
  const spawnZ = startPos[2];

  // Camera Shake state
  const [shakeAmount, setShakeAmount] = useState(0);
  const footstepTimer = useRef(0);

  useEffect(() => {
    camera.position.set(spawnX, spawnY, spawnZ);
    playerRef.current.copy(camera.position);
  }, [camera, playerRef, spawnX, spawnY, spawnZ]);

  useEffect(() => {
    if (damageShakeTrigger > 0) {
      setShakeAmount(0.24); // Start camera shake intensity
    }
  }, [damageShakeTrigger]);

  useEffect(() => {
    const down = (e) => { keys.current[e.code] = true; };
    const up = (e) => { keys.current[e.code] = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);

  useFrame((state, delta) => {
    if (isPaused) return;
    const phase = phaseRef.current;
    if (phase !== "hunt" && phase !== "ritual") return;

    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    right.crossVectors(forward, camera.up).normalize();
    velocity.set(0, 0, 0);

    if (keys.current.KeyW || keys.current.ArrowUp) velocity.add(forward);
    if (keys.current.KeyS || keys.current.ArrowDown) velocity.sub(forward);
    if (keys.current.KeyD || keys.current.ArrowRight) velocity.add(right);
    if (keys.current.KeyA || keys.current.ArrowLeft) velocity.sub(right);

    const moving = velocity.lengthSq() > 0.001;
    const isRunning = keys.current.ShiftLeft || keys.current.ShiftRight;

    if (moving) {
      velocity.normalize();
      const speed = isRunning ? 5.8 : phase === "ritual" ? 3.45 : 4.25;
      nextPosition.copy(camera.position).addScaledVector(velocity, speed * delta);
      
      // Move in X if not blocked
      if (!isBlocked(nextPosition.x, camera.position.z, level)) {
        camera.position.x = nextPosition.x;
      }
      // Move in Z if not blocked
      if (!isBlocked(camera.position.x, nextPosition.z, level)) {
        camera.position.z = nextPosition.z;
      }

      // Footstep audio scheduling
      footstepTimer.current -= delta;
      if (footstepTimer.current <= 0) {
        playFootstep(isRunning);
        footstepTimer.current = isRunning ? 0.33 : 0.52; // Footstep rhythm
      }
    } else {
      footstepTimer.current = 0;
    }

    // View-bobbing
    const bob = moving ? Math.sin(state.clock.getElapsedTime() * 10.5) * 0.035 : 0;
    const groundOffset = getGroundOffset(level, camera.position.x, camera.position.z);
    camera.position.y = spawnY + groundOffset + bob;

    // Decay and Apply Camera Shake
    let currentShakeX = 0;
    let currentShakeY = 0;
    if (shakeAmount > 0.005) {
      currentShakeX = (Math.random() - 0.5) * shakeAmount;
      currentShakeY = (Math.random() - 0.5) * shakeAmount;
      setShakeAmount((s) => s * 0.86); // decay
    }
    camera.position.x += currentShakeX;
    camera.position.y += currentShakeY;

    // Copy to tracker refs
    playerRef.current.copy(camera.position);
    flatPlayer.set(camera.position.x, 0, camera.position.z);

    let activePrompt = null;

    // 1. Check pickup lantern proximity (only if not yet grabbed)
    if (!hasLanternRef.current) {
      const lpFlat = new THREE.Vector3(pickupLanternPos.x, 0, pickupLanternPos.z);
      const distanceToLantern = flatDistance(flatPlayer, lpFlat);
      if (distanceToLantern < 2.0) {
        activePrompt = "Press E to Grab Lamp";
        if (keys.current.KeyE) {
          onPickupLantern();
          activePrompt = null;
        }
      }
    }

    // 2. Check health pickups proximity
    const pickups = HEALTH_PICKUPS[level] || [];
    pickups.forEach((pickup) => {
      if (collectedHealthRef.current.has(pickup.id)) return;
      const pickupPos = new THREE.Vector3(pickup.position[0], 0, pickup.position[2]);
      if (flatDistance(flatPlayer, pickupPos) < 1.6) {
        activePrompt = `Press E to Collect Ayurvedic Herbs`;
        if (keys.current.KeyE) {
          onCollectHealth(pickup.id, pickup.amount);
          activePrompt = null;
        }
      }
    });

    // 3. Check lamp oil flask proximity (only when lantern is held)
    if (hasLanternRef.current) {
      const oilFlasks = LAMP_OIL_PICKUPS[level] || [];
      oilFlasks.forEach((flask) => {
        if (collectedLampOilRef?.current?.has(flask.id)) return;
        const flaskPos = new THREE.Vector3(flask.position[0], 0, flask.position[2]);
        if (flatDistance(flatPlayer, flaskPos) < 1.8) {
          activePrompt = "Press E to Collect Lamp Oil";
          if (keys.current.KeyE) {
            onCollectLampOil(flask.id, flask.amount);
            activePrompt = null;
          }
        }
      });
    }

    // 4. Check level-specific quest items and ritual trigger
    if (hasLanternRef.current) {
      if (level === 1) {
        LEVEL_1_ITEMS.forEach((item) => {
          if (collectedRef.current.has(item.id)) return;
          const itemPos = new THREE.Vector3(item.position[0], 0, item.position[2]);
          if (flatDistance(flatPlayer, itemPos) < 1.45) {
            activePrompt = `Press E to Grab ${item.name}`;
            if (keys.current.KeyE) {
              onCollectLamp(item.id);
              activePrompt = null;
            }
          }
        });

        if (phase === "hunt" && collectedCountRef.current === currentConfig.maxItems) {
          const shrinePos = new THREE.Vector3(...currentConfig.shrinePosition);
          if (flatDistance(flatPlayer, shrinePos) < currentConfig.shrineRadius) {
            activePrompt = "Press E to Perform Ritual";
            if (keys.current.KeyE) {
              onStartRitual();
              activePrompt = null;
            }
          }
        }
      } else if (level === 2) {
        LEVEL_2_ITEMS.forEach((item) => {
          if (collectedRef.current.has(item.id)) return;
          const itemPos = new THREE.Vector3(item.position[0], 0, item.position[2]);
          if (flatDistance(flatPlayer, itemPos) < 2.0) {
            activePrompt = `Press E to Grab ${item.name}`;
            if (keys.current.KeyE) {
              onCollectLamp(item.id);
              activePrompt = null;
            }
          }
        });

        if (phase === "hunt" && collectedCountRef.current === currentConfig.maxItems) {
          const altarPos = new THREE.Vector3(...currentConfig.shrinePosition);
          if (flatDistance(flatPlayer, altarPos) < currentConfig.shrineRadius) {
            activePrompt = "Press E to Perform Ritual";
            if (keys.current.KeyE) {
              onStartRitual();
              activePrompt = null;
            }
          }
        }
      } else if (level === 3) {
        LEVEL_3_ITEMS.forEach((item) => {
          if (collectedRef.current.has(item.id)) return;
          const itemPos = new THREE.Vector3(item.position[0], 0, item.position[2]);
          if (flatDistance(flatPlayer, itemPos) < 2.0) {
            activePrompt = `Press E to Grab ${item.name}`;
            if (keys.current.KeyE) {
              onCollectLamp(item.id);
              activePrompt = null;
            }
          }
        });

        if (phase === "hunt" && collectedCountRef.current === currentConfig.maxItems) {
          const altarPos = new THREE.Vector3(...currentConfig.shrinePosition);
          if (flatDistance(flatPlayer, altarPos) < currentConfig.shrineRadius) {
            activePrompt = "Press E to Perform Ritual";
            if (keys.current.KeyE) {
              onStartRitual();
              activePrompt = null;
            }
          }
        }
      }
    }

    onPromptChange(activePrompt);
  });

  return (
    <PointerLockControls
      makeDefault
      selector=".game-canvas"
      onUnlock={() => {
        if (wasLocked.current) {
          wasLocked.current = false;
          if (phaseRef.current === "hunt" || phaseRef.current === "ritual") {
            onPauseGame(true);
          }
        }
      }}
      onLock={() => {
        wasLocked.current = true;
        onPauseGame(false);
      }}
    />
  );
}
