import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/useGameStore'

interface WindCurrentProps {
  position: [number, number, number]
  height: number
  radius: number
}

export function WindCurrent({ position, height, radius }: WindCurrentProps) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const { planePosition, status, applyUpdraft } = useGameStore()

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 2
    }

    if (status !== 'playing') return

    const dx = planePosition.x - position[0]
    const dz = planePosition.z - position[2]
    const horizontalDist = Math.sqrt(dx * dx + dz * dz)

    const minY = position[1] - height / 2
    const maxY = position[1] + height / 2

    if (horizontalDist < radius && planePosition.y >= minY && planePosition.y <= maxY) {
      applyUpdraft(delta)
    }
  })

  return (
    <mesh ref={meshRef} position={position}>
      <cylinderGeometry args={[radius, radius, height, 16, 1, true]} />
      <meshStandardMaterial
        color="#ffffff"
        transparent
        opacity={0.18}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  )
}