import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/useGameStore'

export function SecretCrane({ position, levelId }: { position: [number, number, number]; levelId: number }) {
  const groupRef = useRef<THREE.Group>(null!)
  const { planePosition, status, foundCranes, discoverCrane } = useGameStore()
  const [taken, setTaken] = useState(false)

  const alreadyFound = foundCranes.includes(levelId)

  useFrame((state, delta) => {
    if (taken || !groupRef.current) return
    groupRef.current.rotation.y += delta * 2.2
    groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 3) * 0.8

    if (status === 'playing') {
      const dist = planePosition.distanceTo(new THREE.Vector3(...position))
      if (dist < 4.5) {
        setTaken(true)
        discoverCrane(levelId)
      }
    }
  })

  if (taken) return null

  return (
    <group ref={groupRef} position={position}>
      {/* Cuerpo de grulla origami */}
      <mesh>
        <octahedronGeometry args={[1.6, 0]} />
        <meshStandardMaterial
          color={alreadyFound ? '#94a3b8' : '#2dd4bf'}
          emissive={alreadyFound ? '#475569' : '#facc15'}
          emissiveIntensity={1.2}
          metalness={0.8}
          roughness={0.1}
        />
      </mesh>
      {/* Alas extendidas */}
      <mesh rotation={[0, 0, 0.3]} position={[-1.6, 0.4, 0]}>
        <boxGeometry args={[2.4, 0.12, 1.4]} />
        <meshStandardMaterial color="#fde047" emissive="#eab308" emissiveIntensity={0.8} />
      </mesh>
      <mesh rotation={[0, 0, -0.3]} position={[1.6, 0.4, 0]}>
        <boxGeometry args={[2.4, 0.12, 1.4]} />
        <meshStandardMaterial color="#fde047" emissive="#eab308" emissiveIntensity={0.8} />
      </mesh>
    </group>
  )
}