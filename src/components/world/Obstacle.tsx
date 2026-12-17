import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/useGameStore'
import type { ShapeType } from '../../levels/levelData'

interface ObstacleProps {
  position: [number, number, number]
  size: [number, number, number]
  color: string
  shape?: ShapeType
  moveAxis?: 'x' | 'y'
  moveRange?: number
  moveSpeed?: number
  rotateSpeed?: number
}

export function Obstacle({
  position,
  size,
  color,
  shape = 'box',
  moveAxis,
  moveRange = 0,
  moveSpeed = 1,
  rotateSpeed = 0,
}: ObstacleProps) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const nearMissTriggered = useRef(false)
  const { planePosition, status, setStatus, triggerNearMiss } = useGameStore()

  const box = useRef(new THREE.Box3())
  const dimensions = useMemo(() => {
    const scaleFactor = shape === 'pyramid' || shape === 'cone' ? 0.65 : 0.94
    return new THREE.Vector3(size[0] * scaleFactor, size[1] * 0.94, size[2] * scaleFactor)
  }, [size, shape])

  useFrame((state, delta) => {
    if (!meshRef.current) return

    const t = state.clock.elapsedTime
    const currentCenter = new THREE.Vector3(...position)

    if (moveAxis === 'x') currentCenter.x += Math.sin(t * moveSpeed) * moveRange
    else if (moveAxis === 'y') currentCenter.y += Math.sin(t * moveSpeed) * moveRange

    meshRef.current.position.copy(currentCenter)

    if (rotateSpeed !== 0) meshRef.current.rotation.z += rotateSpeed * delta

    if (status !== 'playing') return

    let dist: number
    if (rotateSpeed !== 0) {
      const localPoint = planePosition.clone().sub(currentCenter)
      localPoint.applyAxisAngle(new THREE.Vector3(0, 0, 1), -meshRef.current.rotation.z)
      box.current.setFromCenterAndSize(new THREE.Vector3(0, 0, 0), dimensions)
      dist = box.current.distanceToPoint(localPoint)
    } else {
      box.current.setFromCenterAndSize(currentCenter, dimensions)
      dist = box.current.distanceToPoint(planePosition)
    }

    if (dist < 0.7) {
      setStatus('crashed')
    } else if (dist < 2.2 && !nearMissTriggered.current) {
      nearMissTriggered.current = true
      triggerNearMiss()
    }
  })

  return (
    <mesh ref={meshRef} position={position} castShadow receiveShadow>
      {shape === 'box' && <boxGeometry args={size} />}
      {shape === 'pyramid' && <coneGeometry args={[size[0] * 0.7, size[1], 4]} />}
      {shape === 'cone' && <coneGeometry args={[size[0] * 0.5, size[1], 12]} />}
      {shape === 'cylinder' && <cylinderGeometry args={[size[0] * 0.5, size[0] * 0.5, size[1], 16]} />}
      <meshStandardMaterial color={color} roughness={0.75} />
    </mesh>
  )
}