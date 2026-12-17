import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/useGameStore'

export function Collectible({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const currentPos = useRef(new THREE.Vector3(...position))
  const { planePosition, status, magnetTimer, addScore } = useGameStore()
  const collected = useRef(false)

  useEffect(() => {
    if (status === 'playing') {
      currentPos.current.set(...position)
      collected.current = false
      if (meshRef.current) meshRef.current.visible = true
    }
  }, [status, position])

  useFrame((_, delta) => {
    if (collected.current || !meshRef.current) return
    meshRef.current.rotation.y += delta * 2.5

    if (status === 'playing') {
      const dist = planePosition.distanceTo(currentPos.current)
      if (magnetTimer > 0 && dist < 35) {
        currentPos.current.lerp(planePosition, delta * 7.5)
        meshRef.current.position.copy(currentPos.current)
      }
      if (dist < 3.0) {
        collected.current = true
        meshRef.current.visible = false
        addScore(50)
      }
    }
  })

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <octahedronGeometry args={[1.15, 0]} />
      <meshStandardMaterial color="#fde047" emissive="#ca8a04" emissiveIntensity={0.6} />
    </mesh>
  )
}