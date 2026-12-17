import { useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGameStore } from '../../store/useGameStore'
import type { ObstacleData, RingData, WindData } from '../../levels/levelData'
import { Obstacle } from './Obstacle'
import { BoostRing } from './BoostRing'
import { WindCurrent } from './WindCurrent'
import { Collectible } from './Collectible'

interface Chunk {
  z: number
  obstacles: ObstacleData[]
  ring?: RingData
  wind?: WindData
  collectibles: [number, number, number][]
}

export function EndlessGenerator() {
  const { planePosition, status } = useGameStore()
  const [chunks, setChunks] = useState<Chunk[]>([])

  useFrame(() => {
    if (status !== 'playing') {
      if (chunks.length > 0 && status === 'menu') setChunks([])
      return
    }

    const currentZ = planePosition.z
    const lastZ = chunks.length > 0 ? chunks[chunks.length - 1].z : -80

    if (lastZ > currentZ - 650) {
      const nextZ = lastZ - 110
      const difficulty = Math.min(3, Math.abs(nextZ) / 1200)
      const randX = (Math.random() - 0.5) * 44
      const randY = 18 + Math.random() * 24

      const newObstacles: ObstacleData[] = [
        {
          position: [randX - 18, 30, nextZ],
          size: [14, 60, 14],
          color: '#312e81',
        },
        {
          position: [randX + 18, 30, nextZ],
          size: [14, 60, 14],
          color: '#312e81',
        },
      ]

      if (Math.random() > 0.45) {
        newObstacles.push({
          position: [0, randY, nextZ - 55],
          size: [36 + difficulty * 6, 5, 5],
          color: '#ec4899',
          rotateSpeed: (Math.random() > 0.5 ? 1 : -1) * (1.5 + difficulty * 0.5),
        })
      }

      const newChunk: Chunk = {
        z: nextZ,
        obstacles: newObstacles,
        ring: { position: [randX, randY, nextZ] },
        wind: Math.abs(nextZ) % 330 < 110 ? { position: [0, 30, nextZ - 55], height: 75, radius: 15 } : undefined,
        collectibles: [
          [randX, randY + 4, nextZ - 25],
          [randX, randY + 4, nextZ - 45],
        ],
      }

      setChunks((prev) => [...prev.filter((c) => c.z < currentZ + 120), newChunk])
    }
  })

  return (
    <group>
      {chunks.map((chunk) => (
        <group key={chunk.z}>
          {chunk.obstacles.map((obs, i) => (
            <Obstacle
              key={i}
              position={obs.position}
              size={obs.size}
              color={obs.color || '#4f46e5'}
              rotateSpeed={obs.rotateSpeed}
            />
          ))}
          {chunk.ring && <BoostRing position={chunk.ring.position} />}
          {chunk.wind && <WindCurrent position={chunk.wind.position} height={chunk.wind.height} radius={chunk.wind.radius} />}
          {chunk.collectibles.map((pos, i) => (
            <Collectible key={i} position={pos} />
          ))}
        </group>
      ))}
    </group>
  )
}