import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/useGameStore'

export function SupersonicTunnel({
  position,
  length,
  radius,
}: {
  position: [number, number, number]
  length: number
  radius: number
}) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const { planePosition, status, setInTunnel } = useGameStore()

  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.z += delta * 2.5
    if (status !== 'playing') return

    const dx = planePosition.x - position[0]
    const dy = planePosition.y - position[1]
    const horizDist = Math.sqrt(dx * dx + dy * dy)
    const halfLen = length / 2

    if (horizDist < radius && planePosition.z <= position[2] + halfLen && planePosition.z >= position[2] - halfLen) {
      setInTunnel(true)
    }
  })

  return (
    <mesh ref={meshRef} position={position} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[radius, radius, length, 24, 1, true]} />
      <meshStandardMaterial
        color="#38bdf8"
        emissive="#0ea5e9"
        emissiveIntensity={0.7}
        transparent
        opacity={0.28}
        side={THREE.DoubleSide}
        wireframe
      />
    </mesh>
  )
}