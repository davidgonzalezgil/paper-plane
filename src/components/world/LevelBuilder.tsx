import { Sparkles } from '@react-three/drei'
import { LEVELS } from '../../levels/levelData'
import { useGameStore } from '../../store/useGameStore'
import { Obstacle } from './Obstacle'
import { BoostRing } from './BoostRing'
import { Collectible } from './Collectible'
import { WindCurrent } from './WindCurrent'
import { Scenery } from './Scenery'
import { MagnetOrb } from './MagnetOrb'
import { EndlessGenerator } from './EndlessGenerator'
import { SecretCrane } from './SecretCrane'
import { SupersonicTunnel } from './SupersonicTunnel'
import { DynamicHazard } from './DynamicHazard'

export function LevelBuilder() {
  const currentLevel = useGameStore((state) => state.currentLevel)
  const status = useGameStore((state) => state.status)
  const level = LEVELS[currentLevel] || LEVELS[0]
  const isPlaying = status === 'playing'

  return (
    <>
      <color attach="background" args={[level.skyColor]} />
      <fog attach="fog" args={[level.skyColor, 100, 540]} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5000, 5000]} />
        <meshStandardMaterial color={level.groundColor} roughness={0.9} />
      </mesh>

      <Scenery />

      {level.isEndless && <EndlessGenerator />}

      {isPlaying && level.weather === 'snow' && (
        <Sparkles count={1200} scale={[350, 140, 1900]} position={[0, 55, -850]} size={4.5} speed={1.7} color="#ffffff" />
      )}
      {isPlaying && level.weather === 'dust' && (
        <Sparkles count={900} scale={[350, 95, 1900]} position={[0, 45, -850]} size={3.2} speed={1.0} color="#fef08a" />
      )}
      {isPlaying && level.weather === 'stars' && (
        <Sparkles count={1400} scale={[650, 240, 2000]} position={[0, 110, -850]} size={3.5} speed={0.25} color="#38bdf8" />
      )}
      {isPlaying && level.weather === 'lava' && (
        <Sparkles count={1100} scale={[350, 120, 1900]} position={[0, 50, -850]} size={4.2} speed={1.8} color="#fb923c" />
      )}
      {isPlaying && level.weather === 'sakura' && (
        <Sparkles count={1100} scale={[350, 120, 1900]} position={[0, 50, -850]} size={4.0} speed={1.2} color="#f472b6" />
      )}
      {isPlaying && level.weather === 'bubbles' && (
        <Sparkles count={1100} scale={[350, 120, 1900]} position={[0, 50, -850]} size={4.2} speed={1.4} color="#bae6fd" />
      )}

      {level.obstacles.map((obs, idx) => (
        <Obstacle
          key={`obs-${level.id}-${idx}`}
          position={obs.position}
          size={obs.size}
          color={obs.color || level.obstacleColor}
          shape={obs.shape}
          moveAxis={obs.moveAxis}
          moveRange={obs.moveRange}
          moveSpeed={obs.moveSpeed}
          rotateSpeed={obs.rotateSpeed}
        />
      ))}

      {level.winds.map((wind, idx) => (
        <WindCurrent key={`wind-${level.id}-${idx}`} position={wind.position} height={wind.height} radius={wind.radius} />
      ))}

      {level.tunnels?.map((tun, idx) => (
        <SupersonicTunnel key={`tun-${level.id}-${idx}`} position={tun.position} length={tun.length} radius={tun.radius} />
      ))}

      {level.hazards?.map((haz, idx) => (
        <DynamicHazard key={`haz-${level.id}-${idx}`} position={haz.position} type={haz.type} interval={haz.interval} />
      ))}

      {level.secretCrane && <SecretCrane position={level.secretCrane} levelId={level.id} />}

      {level.rings.map((ring, idx) => (
        <BoostRing
          key={`ring-${level.id}-${idx}`}
          position={ring.position}
          rotation={ring.rotation}
          isGoal={ring.isGoal}
          isCheckpoint={ring.isCheckpoint}
          moveAxis={ring.moveAxis}
          moveRange={ring.moveRange}
          moveSpeed={ring.moveSpeed}
        />
      ))}

      {level.collectibles.map((pos, idx) => (
        <Collectible key={`col-${level.id}-${idx}`} position={pos} />
      ))}

      {level.magnets.map((pos, idx) => (
        <MagnetOrb key={`mag-${level.id}-${idx}`} position={pos} />
      ))}
    </>
  )
}