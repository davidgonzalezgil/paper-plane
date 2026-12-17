import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/useGameStore'

export function MagnetOrb({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const [collected, setCollected] = useState(false)
  const { planePosition, status, triggerMagnet } = useGameStore()
  const previousStatus = useRef(status)

  useFrame((_, delta) => {
    if (status !== previousStatus.current) {
      previousStatus.current = status
      if (status === 'playing') setCollected(false)
    }

    if (collected || !meshRef.current) return
    meshRef.current.rotation.x += delta * 2
    meshRef.current.rotation.y += delta * 3

    if (status === 'playing') {
      const dist = planePosition.distanceTo(new THREE.Vector3(...position))
      if (dist < 3.4) {
        setCollected(true)
        triggerMagnet()
      }
    }
  })

  if (collected) return null

  return (
    <mesh ref={meshRef} position={position}>
      <torusKnotGeometry args={[1.0, 0.3, 48, 8]} />
      <meshStandardMaterial color="#c084fc" emissive="#9333ea" emissiveIntensity={0.9} />
    </mesh>
  )
}