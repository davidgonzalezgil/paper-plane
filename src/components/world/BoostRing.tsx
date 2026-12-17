import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/useGameStore'

interface BoostRingProps {
  position: [number, number, number]
  rotation?: [number, number, number]
  isGoal?: boolean
  isCheckpoint?: boolean
  moveAxis?: 'x' | 'y'
  moveRange?: number
  moveSpeed?: number
}

export function BoostRing({
  position,
  rotation = [0, 0, 0],
  isGoal = false,
  isCheckpoint = false,
  moveAxis,
  moveRange = 0,
  moveSpeed = 1.5,
}: BoostRingProps) {
  const ringRef = useRef<THREE.Mesh>(null!)
  const [triggered, setTriggered] = useState(false)
  const { planePosition, status, triggerBoost, addScore, setStatus, reachCheckpoint } = useGameStore()

  useFrame((state, delta) => {
    if (!ringRef.current) return
    ringRef.current.rotation.z += delta * 1.8

    const t = state.clock.elapsedTime
    const currentPos = new THREE.Vector3(...position)
    if (moveAxis === 'x') currentPos.x += Math.sin(t * moveSpeed) * moveRange
    else if (moveAxis === 'y') currentPos.y += Math.sin(t * moveSpeed) * moveRange
    ringRef.current.position.copy(currentPos)

    if (status !== 'playing' || triggered) return

    const distance = planePosition.distanceTo(currentPos)
    if (distance < (isGoal ? 7.0 : 4.8)) {
      setTriggered(true)
      if (isGoal) {
        addScore(500)
        setStatus('won')
      } else if (isCheckpoint) {
        reachCheckpoint(currentPos)
        triggerBoost()
        addScore(200)
      } else {
        triggerBoost()
        addScore(100)
        setTimeout(() => setTriggered(false), 3000)
      }
    }
  })

  const color = isGoal ? '#facc15' : isCheckpoint ? '#4ade80' : '#38bdf8'
  const emissive = isGoal ? '#eab308' : isCheckpoint ? '#16a34a' : '#0284c7'

  return (
    <mesh ref={ringRef} position={position} rotation={rotation}>
      <torusGeometry args={[isGoal ? 6.0 : 4.0, 0.38, 16, 32]} />
      <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={0.9} />
    </mesh>
  )
}