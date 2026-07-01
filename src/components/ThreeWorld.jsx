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
        if (level === 3 && x > -9.8 && x < 9.8 && z > -31.5 && z < -20.5) continue;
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

export function UndergroundSanctum({ level }) {
  if (level !== 3) return null;

  const pathMarkers = [
    [0.0, -0.15, -14.9],
    [0.0, -0.58, -16.2],
    [0.0, -1.02, -17.5],
    [0.0, -1.45, -18.8],
    [0.0, -1.9, -20.1],
    [0.0, -2.35, -21.4],
    [0.0, -2.78, -22.7],
    [0.0, -2.95, -24.0],
  ];

  const ghostCues = [
    [-5.8, -2.7, -25.4],
    [5.8, -2.7, -25.0],
    [0.0, -2.7, -29.2],
  ];

  return (
    <group>
      {/* Sloped descent from mandir door to the basement chamber */}
      <mesh position={[0, -1.45, -17.7]} rotation={[-0.26, 0, 0]} receiveShadow>
        <boxGeometry args={[3.2, 0.18, 9.4]} />
        <meshStandardMaterial color="#241713" roughness={0.9} />
      </mesh>

      {/* Basement chamber floor */}
      <mesh position={[0, -3.05, -26.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 11]} />
        <meshStandardMaterial color="#1a120f" roughness={0.95} />
      </mesh>

      {/* Chamber walls */}
      <mesh position={[0, -1.85, -31.6]} castShadow receiveShadow>
        <boxGeometry args={[18.6, 2.6, 0.7]} />
        <meshStandardMaterial color="#2a1813" roughness={0.9} />
      </mesh>
      <mesh position={[-9.1, -1.85, -26.0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 2.6, 11.2]} />
        <meshStandardMaterial color="#2a1813" roughness={0.9} />
      </mesh>
      <mesh position={[9.1, -1.85, -26.0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 2.6, 11.2]} />
        <meshStandardMaterial color="#2a1813" roughness={0.9} />
      </mesh>

      {/* Front retaining wall leaves center opening toward the ramp */}
      <mesh position={[-6.3, -1.85, -20.4]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 2.6, 0.7]} />
        <meshStandardMaterial color="#2a1813" roughness={0.9} />
      </mesh>
      <mesh position={[6.3, -1.85, -20.4]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 2.6, 0.7]} />
        <meshStandardMaterial color="#2a1813" roughness={0.9} />
      </mesh>

      {/* Low atmospheric lighting underground */}
      <pointLight position={[0, -1.2, -26.5]} color="#ff5a24" intensity={1.8} distance={15} decay={2.3} />

      {/* Flame breadcrumb path to teach players where to descend */}
      {pathMarkers.map((position, idx) => (
        <group key={`path-guide-${idx}`} position={position}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.35, 0.5, 24]} />
            <meshStandardMaterial color="#ff8f40" emissive="#ff4c12" emissiveIntensity={1.5} transparent opacity={0.72} />
          </mesh>
          <pointLight position={[0, 0.24, 0]} color="#ff7a2a" intensity={1.2} distance={2.8} decay={2.0} />
        </group>
      ))}

      {/* Ominous red cues near ghost patrol zones so players know danger areas */}
      {ghostCues.map((position, idx) => (
        <group key={`ghost-cue-${idx}`} position={position}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.28, 0.18, 10]} />
            <meshStandardMaterial color="#2d1713" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial color="#ff3b2b" emissive="#ff1200" emissiveIntensity={2.7} />
          </mesh>
          <pointLight position={[0, 0.2, 0]} color="#ff2d1f" intensity={1.4} distance={3.8} decay={2.2} />
        </group>
      ))}
    </group>
  );
}

export function UndergroundClutter({ level }) {
  if (level !== 3) return null;

  const props = [
    { id: 0, position: [-6.8, -2.95, -29.0], color: "#3a241c", scale: 1.0 },
    { id: 1, position: [-4.8, -2.95, -24.2], color: "#412820", scale: 0.8 },
    { id: 2, position: [6.6, -2.95, -28.5], color: "#3d261e", scale: 1.1 },
    { id: 3, position: [4.9, -2.95, -23.9], color: "#3f2820", scale: 0.85 },
    { id: 4, position: [0.0, -2.95, -30.0], color: "#2f1d17", scale: 1.2 },
    { id: 5, position: [-7.4, -2.95, -21.8], color: "#3b241c", scale: 0.95 },
    { id: 6, position: [7.5, -2.95, -21.9], color: "#3b241c", scale: 0.95 },
  ];

  return (
    <group>
      {props.map((prop) => (
        <group key={prop.id} position={prop.position}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.9 * prop.scale, 0.22, 0.9 * prop.scale]} />
            <meshStandardMaterial color={prop.color} roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.18, 0.18, 8]} />
            <meshStandardMaterial color="#6d4a37" roughness={0.88} />
          </mesh>
          <mesh position={[0.08, 0.27, -0.04]} castShadow>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshStandardMaterial color="#b38f68" roughness={0.72} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
