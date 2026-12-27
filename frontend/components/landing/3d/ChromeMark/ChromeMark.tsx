"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Scene } from "@/components/landing/3d/Scene/Scene";

/** Points traced from public/brand/icon-mark.png at 6x its size; y grows downwards there. */
const at = (x: number, y: number) => new THREE.Vector3((x - 312) / 130, (366 - y) / 130, 0);

const TUBE_RADIUS = 0.34;
const STROKE_START = at(180, 298);
const STROKE_END = at(518, 588);

/** The "i" stem, the hook under it and the "A", as one bent rod. */
function strokePath() {
  const path = new THREE.CurvePath<THREE.Vector3>();
  path.add(new THREE.LineCurve3(STROKE_START, at(108, 505)));
  path.add(new THREE.CubicBezierCurve3(at(108, 505), at(78, 592), at(182, 628), at(222, 560)));
  path.add(new THREE.LineCurve3(at(222, 560), at(336, 315)));
  path.add(new THREE.QuadraticBezierCurve3(at(336, 315), at(362, 264), at(390, 315)));
  path.add(new THREE.LineCurve3(at(390, 315), STROKE_END));
  return path;
}

/** Light panels in a dim room: chrome is mostly what it reflects. */
function studio(accent: string) {
  const room = new THREE.Scene();
  room.background = new THREE.Color("#17181c");
  const strip = (width: number, height: number, x: number, y: number, z: number, color: THREE.Color) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
    );
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  const white = (level: number) => new THREE.Color(level, level, level);
  strip(16, 6, 0, 7, 2, white(4));
  strip(4, 16, -7, 0, 3, white(2.4));
  strip(3, 16, 7, 0, 1, white(1.6));
  strip(14, 1.2, 0, -5, 4, white(1.6));
  // Behind the camera: what the faces turned to the viewer show. Two wide bands stay calm.
  strip(18, 4, 0, 4, 9, white(1.7));
  strip(18, 2.5, 0, -3.5, 9, white(0.5));
  strip(5, 12, -4, -1, -7, new THREE.Color(accent).multiplyScalar(4));
  strip(3, 10, 5, 1, -7, new THREE.Color(accent).multiplyScalar(2));
  return room;
}

function Mark({ progressRef }: { progressRef: MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);
  const viewportWidth = useThree((state) => state.viewport.width);

  const { tube, material } = useMemo(
    () => ({
      tube: new THREE.TubeGeometry(strokePath(), 260, TUBE_RADIUS, 40, false),
      material: new THREE.MeshStandardMaterial({ color: "#dbe6fb", metalness: 1, roughness: 0.16 })
    }),
    []
  );

  useEffect(
    () => () => {
      tube.dispose();
      material.dispose();
    },
    [tube, material]
  );

  useEffect(() => {
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--ds-primary").trim() || "#0274bd";
    const generator = new THREE.PMREMGenerator(gl);
    const environment = generator.fromScene(studio(accent), 0.02);
    scene.environment = environment.texture;
    invalidate();
    return () => {
      scene.environment = null;
      environment.dispose();
      generator.dispose();
    };
  }, [gl, scene, invalidate]);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;
    const t = clock.elapsedTime;
    // One turn across the wall section, plus a slow sway so it never sits dead still.
    group.rotation.y = -0.5 + progressRef.current * Math.PI * 2 + Math.sin(t * 0.45) * 0.14;
    group.rotation.x = Math.sin(t * 0.31) * 0.07;
    group.position.y = Math.sin(t * 0.6) * 0.06;
  });

  return (
    // Shrinks on narrow canvases so the mark is never cut off.
    <group ref={groupRef} scale={Math.min(1, viewportWidth / 4.6)}>
      <mesh geometry={tube} material={material} />
      {[STROKE_START, STROKE_END].map((end) => (
        <mesh key={end.x} position={end} material={material}>
          <sphereGeometry args={[TUBE_RADIUS, 40, 24]} />
        </mesh>
      ))}
      <mesh position={at(187, 157)} material={material}>
        <sphereGeometry args={[0.48, 48, 32]} />
      </mesh>
    </group>
  );
}

type ChromeMarkProps = {
  /** 0 to 1 across the wall section. */
  progressRef: MutableRefObject<number>;
  /** False while off screen: stops the render loop. */
  active: boolean;
  /** Reduced motion: draw once, no movement. */
  still: boolean;
};

export function ChromeMark({ progressRef, active, still }: ChromeMarkProps) {
  return (
    <Scene frameloop={still ? "demand" : active ? "always" : "never"}>
      <Mark progressRef={progressRef} />
    </Scene>
  );
}
