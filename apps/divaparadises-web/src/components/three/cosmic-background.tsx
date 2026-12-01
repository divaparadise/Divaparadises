"use client";

import { Float, Sparkles, Stars } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { useRef } from "react";
import type { Group } from "three";

/** วัตถุลอยรอบ ๆ (wireframe relics) — หมุนช้า ๆ ด้วย useFrame */
function CosmicRelics() {
  const group = useRef<Group>(null);

  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.06;
    group.current.rotation.x += delta * 0.02;
  });

  return (
    <group ref={group}>
      <Float speed={1.1} rotationIntensity={0.4} floatIntensity={0.9}>
        <mesh position={[-2.2, 0.6, -1]}>
          <icosahedronGeometry args={[0.62, 1]} />
          <meshStandardMaterial
            color="#a855f7"
            wireframe
            transparent
            opacity={0.55}
          />
        </mesh>
      </Float>

      <Float speed={0.9} rotationIntensity={0.6} floatIntensity={1.1}>
        <mesh position={[2.4, -0.7, -1.4]}>
          <torusGeometry args={[0.55, 0.02, 16, 64]} />
          <meshStandardMaterial
            color="#f5c97a"
            emissive="#f5c97a"
            emissiveIntensity={0.6}
          />
        </mesh>
      </Float>

      <Float speed={1.4} rotationIntensity={0.5} floatIntensity={0.8}>
        <mesh position={[0.4, 1.6, -2]}>
          <octahedronGeometry args={[0.3, 0]} />
          <meshStandardMaterial
            color="#f472b6"
            wireframe
            transparent
            opacity={0.5}
          />
        </mesh>
      </Float>
    </group>
  );
}

type CosmicBackgroundProps = {
  /** หยุด render เมื่ออยู่นอก viewport (ประหยัด GPU) */
  paused?: boolean;
};

/**
 * 3D Cosmic Background — Three.js + React Three Fiber + Drei
 * ---------------------------------------------------------------------------
 * - `dpr=[1, 1.5]` + `antialias: false` + `alpha: true` เพื่อเบาและซ้อนกับ gradient CSS ได้
 * - `frameloop="demand"` เมื่อ paused หรือผู้ใช้ตั้ง `prefers-reduced-motion`
 * - `fallback={null}` = ถ้าเครื่องไม่รองรับ WebGL จะไม่พังหน้าเว็บ (เหลือ CSS star field เดิม)
 * - ต้องโหลดผ่าน `cosmic-background-lazy.tsx` (ssr: false) เท่านั้น
 */
export function CosmicBackground({ paused = false }: CosmicBackgroundProps) {
  const reduceMotion = useReducedMotion();

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 55 }}
      frameloop={paused || reduceMotion ? "demand" : "always"}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      fallback={null}
    >
      <ambientLight intensity={0.35} />
      <pointLight position={[4, 4, 6]} intensity={22} color="#a855f7" />
      <pointLight position={[-5, -3, 2]} intensity={14} color="#f472b6" />

      <Stars
        radius={60}
        depth={40}
        count={1400}
        factor={3}
        saturation={0}
        fade
        speed={0.6}
      />

      <Sparkles
        count={40}
        scale={[10, 6, 4]}
        size={2}
        speed={0.25}
        opacity={0.6}
        color="#c9a4ff"
      />

      <CosmicRelics />
    </Canvas>
  );
}
