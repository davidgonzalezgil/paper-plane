import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/useGameStore'

export function DynamicHazard({
  position,
  type,
  interval,
}: {
  position: [number, number, number]
  type: 'geyser' | 'lightning'
  interval: number
}) {
  const beamRef = useRef<THREE.Mesh>(null!)
  const { planePosition, status, setStatus } = useGameStore()

  useFrame((state) => {
    if (!beamRef.current) return
    const cycle = (state.clock.elapsedTime % interval) / interval
    const isActive = cycle > 0.65

    beamRef.current.visible = isActive
    if (!isActive || status !== 'playing') return

    const dx = planePosition.x - position[0]
    const dz = planePosition.z - position[2]
    const dist = Math.sqrt(dx * dx + dz * dz)

    if (dist < 4.5 && planePosition.y < 95) {
      setStatus('crashed')
    }
  })

  return (
    <group position={position}>
      {/* Base de advertencia */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, 0]}>
        <ringGeometry args={[2.5, 4.8, 24]} />
        <meshStandardMaterial
          color={type === 'geyser' ? '#f97316' : '#facc15'}
          emissive={type === 'geyser' ? '#ea580c' : '#eab308'}
          emissiveIntensity={1.5}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Columna activa */}
      <mesh ref={beamRef} position={[0, 48, 0]} visible={false}>
        <cylinderGeometry args={[type === 'geyser' ? 3.8 : 1.5, type === 'geyser' ? 4.5 : 1.5, 96, 16]} />
        <meshStandardMaterial
          color={type === 'geyser' ? '#ef4444' : '#fef08a'}
          emissive={type === 'geyser' ? '#f97316' : '#38bdf8'}
          emissiveIntensity={2.2}
          transparent
          opacity={0.85}
        />
      </mesh>
    </group>
  )
}