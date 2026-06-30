import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { LEVEL_CONFIGS } from "../constants.js";

export function SceneLights({ phase }) {
  const ritual = phase === "ritual";
  return (
    <>
      <fog attach="fog" args={["#020202", ritual ? 12 : 20, ritual ? 38 : 55]} />
      <ambientLight intensity={ritual ? 0.55 : 0.85} color="#aa8870" />
      <directionalLight position={[-8, 10, -5]} intensity={ritual ? 1.0 : 1.8} color="#d4b090" castShadow />
      <hemisphereLight args={["#9b7060", "#3a2a1e", ritual ? 0.6 : 0.9]} />
    </>
  );
}

export function BrickFloor({ level }) {
  const limit = LEVEL_CONFIGS[level].mapLimit;
  const bricks = useMemo(() => {
    const items = [];
    let index = 0;
    for (let x = -limit + 1; x <= limit - 1; x += 2) {
      for (let z = -limit + 1; z <= limit - 1; z += 1.2) {
        if (level === 2 && x > -4.0 && x < 4.0 && z > -20.0 && z < -12.0) continue;
        const offset = Math.round(z * 10) % 2 === 0 ? 0 : 0.95;
        items.push({
          key: index,
          position: [x + offset, 0.01, z],
          color: index % 3 === 0 ? "#39241d" : index % 3 === 1 ? "#2c1b17" : "#4b2b22",
        });
        index++;
      }
    }
    return items;
  }, [level, limit]);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[limit * 2 + 6, limit * 2 + 6]} />
        <meshStandardMaterial color="#150f0d" roughness={0.92} metalness={0.02} />
      </mesh>
      {bricks.map((brick) => (
        <mesh key={brick.key} position={brick.position} receiveShadow>
          <boxGeometry args={[1.76, 0.025, 0.95]} />
          <meshStandardMaterial color={brick.color} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

export function WindowFace({ face, size }) {
  const positions = [-0.85, 0.85];
  return (
    <>
      {positions.map((offset) => {
        const frontOffset = face === "east" || face === "west" ? size[0] / 2 + 0.04 : size[2] / 2 + 0.04;
        const isXFace = face === "east" || face === "west";
        const direction = face === "east" || face === "north" ? 1 : -1;
        const base = isXFace ? [frontOffset * direction, 1.05, offset] : [offset, 1.05, frontOffset * direction];
        const rotation = isXFace ? [0, Math.PI / 2, 0] : [0, 0, 0];
        return (
          <group key={offset} position={base} rotation={rotation}>
            <mesh><boxGeometry args={[0.08, 1.03, 0.84]} /><meshStandardMaterial color="#0a0807" roughness={0.7} /></mesh>
            <mesh position={[0.045, 0, 0]}><boxGeometry args={[0.08, 1.14, 0.95]} /><meshStandardMaterial color="#6b301f" roughness={0.8} /></mesh>
            {[-0.28, 0, 0.28].map((bar) => (
              <mesh key={bar} position={[0.095, 0, bar]}><boxGeometry args={[0.08, 1.12, 0.035]} /><meshStandardMaterial color="#190e0b" roughness={0.65} /></mesh>
            ))}
            {[-0.34, 0.34].map((bar) => (
              <mesh key={bar} position={[0.1, bar, 0]}><boxGeometry args={[0.08, 0.035, 0.86]} /><meshStandardMaterial color="#190e0b" roughness={0.65} /></mesh>
            ))}
          </group>
        );
      })}
    </>
  );
}

export function House({ house }) {
  const [sx, sy, sz] = house.size;
  const enterable = house.enterable ?? false;

  if (!enterable) {
    // Original solid box for decorative boundary buildings
    return (
      <group position={house.position}>
        <mesh castShadow receiveShadow><boxGeometry args={house.size} /><meshStandardMaterial color="#4a241d" roughness={0.86} /></mesh>
        <mesh position={[0, sy / 2 + 0.16, 0]} castShadow receiveShadow><boxGeometry args={[sx + 0.65, 0.32, sz + 0.65]} /><meshStandardMaterial color="#15100f" roughness={0.75} /></mesh>
        <mesh position={[0, sy / 2 + 0.44, 0]} castShadow receiveShadow><boxGeometry args={[sx + 0.28, 0.32, sz + 0.28]} /><meshStandardMaterial color="#241612" roughness={0.75} /></mesh>
        <WindowFace face={house.face} size={house.size} />
      </group>
    );
  }

  // ── Enterable house: render 4 separate wall panels with a door gap ──────
  // Door opening: 1.8 units wide, 2.4 units tall, centred on the face
  const DOOR_W  = 1.8;  // door width
  const DOOR_H_VIS = 2.4; // door height (visual)
  const wallH   = sy;   // full wall height
  const wallMat = <meshStandardMaterial color="#4a241d" roughness={0.86} />;
  const roofMat = <meshStandardMaterial color="#15100f" roughness={0.75} />;
  const archMat = <meshStandardMaterial color="#1e0f0a" roughness={0.7} />;

  // Panel widths (front face split around door)
  const sideW = (sx - DOOR_W) / 2;  // each half-panel on the face wall

  // Faces: east = door on +x wall; west = door on -x wall
  const isXFace = house.face === "east" || house.face === "west";
  const sign    = house.face === "east" || house.face === "north" ? 1 : -1;

  return (
    <group position={house.position}>
      {/* ── Roof eaves ── */}
      <mesh position={[0, sy / 2 + 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[sx + 0.65, 0.32, sz + 0.65]} />{roofMat}
      </mesh>
      <mesh position={[0, sy / 2 + 0.44, 0]} castShadow receiveShadow>
        <boxGeometry args={[sx + 0.28, 0.32, sz + 0.28]} /><meshStandardMaterial color="#241612" roughness={0.75} />
      </mesh>

      {/* ── Back wall (opposite door face) ── */}
      {isXFace ? (
        <mesh position={[-sign * sx / 2 + sign * 0.15, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.3, wallH, sz]} />{wallMat}
        </mesh>
      ) : (
        <mesh position={[0, 0, -sign * sz / 2 + sign * 0.15]} castShadow receiveShadow>
          <boxGeometry args={[sx, wallH, 0.3]} />{wallMat}
        </mesh>
      )}

      {/* ── Two side walls (perpendicular to door) ── */}
      {isXFace ? (
        <>
          <mesh position={[0, 0,  sz / 2 - 0.15]} castShadow receiveShadow>
            <boxGeometry args={[sx, wallH, 0.3]} />{wallMat}
          </mesh>
          <mesh position={[0, 0, -sz / 2 + 0.15]} castShadow receiveShadow>
            <boxGeometry args={[sx, wallH, 0.3]} />{wallMat}
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[ sx / 2 - 0.15, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.3, wallH, sz]} />{wallMat}
          </mesh>
          <mesh position={[-sx / 2 + 0.15, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.3, wallH, sz]} />{wallMat}
          </mesh>
        </>
      )}

      {/* ── Front face: two half-panels flanking the door gap ── */}
      {isXFace ? (
        <>
          {/* Left panel */}
          <mesh position={[sign * (sx / 2 - 0.15), 0, -(DOOR_W / 2 + sideW / 2)]} castShadow receiveShadow>
            <boxGeometry args={[0.3, wallH, sideW]} />{wallMat}
          </mesh>
          {/* Right panel */}
          <mesh position={[sign * (sx / 2 - 0.15), 0,  (DOOR_W / 2 + sideW / 2)]} castShadow receiveShadow>
            <boxGeometry args={[0.3, wallH, sideW]} />{wallMat}
          </mesh>
          {/* Lintel above door */}
          <mesh position={[sign * (sx / 2 - 0.15), DOOR_H_VIS / 2 + (wallH - DOOR_H_VIS) / 4, 0]} castShadow>
            <boxGeometry args={[0.3, wallH - DOOR_H_VIS, DOOR_W + 0.3]} />{wallMat}
          </mesh>
          {/* Door arch frame */}
          <mesh position={[sign * (sx / 2 - 0.04), DOOR_H_VIS / 2, 0]} castShadow>
            <boxGeometry args={[0.2, DOOR_H_VIS, DOOR_W + 0.06]} />{archMat}
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[-(DOOR_W / 2 + sideW / 2), 0, sign * (sz / 2 - 0.15)]} castShadow receiveShadow>
            <boxGeometry args={[sideW, wallH, 0.3]} />{wallMat}
          </mesh>
          <mesh position={[ (DOOR_W / 2 + sideW / 2), 0, sign * (sz / 2 - 0.15)]} castShadow receiveShadow>
            <boxGeometry args={[sideW, wallH, 0.3]} />{wallMat}
          </mesh>
          <mesh position={[0, DOOR_H_VIS / 2 + (wallH - DOOR_H_VIS) / 4, sign * (sz / 2 - 0.15)]} castShadow>
            <boxGeometry args={[DOOR_W + 0.3, wallH - DOOR_H_VIS, 0.3]} />{wallMat}
          </mesh>
          <mesh position={[0, DOOR_H_VIS / 2, sign * (sz / 2 - 0.04)]} castShadow>
            <boxGeometry args={[DOOR_W + 0.06, DOOR_H_VIS, 0.2]} />{archMat}
          </mesh>
        </>
      )}

      {/* Windows on non-door faces */}
      <WindowFace face={house.face} size={house.size} />
    </group>
  );
}

export function CourtyardWalls({ level }) {
  const limit = LEVEL_CONFIGS[level].mapLimit + 1;
  const wallMaterial = <meshStandardMaterial color="#211513" roughness={0.92} />;
  return (
    <group>
      <mesh position={[0, 1.55, -limit]} castShadow receiveShadow><boxGeometry args={[limit * 2 + 2, 3.1, 1]} />{wallMaterial}</mesh>
      <mesh position={[0, 1.55, limit]} castShadow receiveShadow><boxGeometry args={[limit * 2 + 2, 3.1, 1]} />{wallMaterial}</mesh>
      <mesh position={[-limit, 1.55, 0]} castShadow receiveShadow><boxGeometry args={[1, 3.1, limit * 2 + 2]} />{wallMaterial}</mesh>
      <mesh position={[limit, 1.55, 0]} castShadow receiveShadow><boxGeometry args={[1, 3.1, limit * 2 + 2]} />{wallMaterial}</mesh>
    </group>
  );
}
