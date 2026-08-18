import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

function CoreSphere({ mouseRef }) {
  const meshRef = useRef()
  const ringRef1 = useRef()
  const ringRef2 = useRef()
  const ringRef3 = useRef()
  const dotsRef = useRef()

  const dotPositions = useMemo(() => {
    const pos = []
    const count = 120
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(-1 + (2 * i) / count)
      const theta = Math.sqrt(count * Math.PI) * phi
      const r = 1.6 + Math.random() * 0.4
      pos.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      )
    }
    return new Float32Array(pos)
  }, [])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const mx = mouseRef?.current?.x || 0
    const my = mouseRef?.current?.y || 0

    if (meshRef.current) {
      meshRef.current.rotation.y = t * 0.15 + mx * 0.3
      meshRef.current.rotation.x = t * 0.07 + my * 0.2
    }
    if (ringRef1.current) {
      ringRef1.current.rotation.z = t * 0.3
      ringRef1.current.rotation.x = 0.4 + my * 0.1
    }
    if (ringRef2.current) {
      ringRef2.current.rotation.x = t * 0.2
      ringRef2.current.rotation.y = 0.6 + mx * 0.1
    }
    if (ringRef3.current) {
      ringRef3.current.rotation.y = t * 0.15
      ringRef3.current.rotation.z = 0.8
    }
    if (dotsRef.current) {
      dotsRef.current.rotation.y = t * 0.05
    }
  })

  return (
    <group>
      {/* Core icosahedron wireframe */}
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[1, 3]} />
        <meshBasicMaterial color="#8B5CF6" wireframe opacity={0.35} transparent />
      </mesh>

      {/* Glowing inner sphere */}
      <mesh>
        <sphereGeometry args={[0.7, 32, 32]} />
        <meshStandardMaterial
          color="#4C1D95"
          emissive="#7C3AED"
          emissiveIntensity={0.8}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Orbital ring 1 */}
      <mesh ref={ringRef1}>
        <torusGeometry args={[1.8, 0.012, 8, 120]} />
        <meshBasicMaterial color="#8B5CF6" transparent opacity={0.6} />
      </mesh>

      {/* Orbital ring 2 */}
      <mesh ref={ringRef2}>
        <torusGeometry args={[2.1, 0.008, 8, 120]} />
        <meshBasicMaterial color="#67E8F9" transparent opacity={0.4} />
      </mesh>

      {/* Orbital ring 3 */}
      <mesh ref={ringRef3}>
        <torusGeometry args={[1.5, 0.006, 8, 100]} />
        <meshBasicMaterial color="#C4B5FD" transparent opacity={0.3} />
      </mesh>

      {/* Dot cloud */}
      <points ref={dotsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={dotPositions.length / 3}
            array={dotPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#8B5CF6"
          size={0.04}
          transparent
          opacity={0.7}
          sizeAttenuation
        />
      </points>

      {/* Scanning plane */}
      <ScanPlane />
    </group>
  )
}

function ScanPlane() {
  const ref = useRef()
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (ref.current) {
      ref.current.position.y = Math.sin(t * 0.8) * 1.4
      ref.current.material.opacity = 0.08 + Math.abs(Math.sin(t * 0.8)) * 0.08
    }
  })
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[3.5, 3.5]} />
      <meshBasicMaterial color="#67E8F9" transparent opacity={0.08} side={THREE.DoubleSide} />
    </mesh>
  )
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight position={[3, 3, 3]} color="#8B5CF6" intensity={2} />
      <pointLight position={[-3, -2, 2]} color="#67E8F9" intensity={1.5} />
      <pointLight position={[0, 0, 4]} color="#ffffff" intensity={0.5} />
    </>
  )
}

export default function AICore({ style = {}, mouseRef }) {
  return (
    <div style={{ position: 'absolute', inset: 0, ...style }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Lights />
        <CoreSphere mouseRef={mouseRef} />
      </Canvas>
    </div>
  )
}
