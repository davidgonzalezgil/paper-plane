import { useRef, useEffect, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Trail } from '@react-three/drei'
import * as THREE from 'three'
import { useGameStore } from '../../store/useGameStore'
import { PLANE_SKINS } from '../../levels/planeSkins'
import { LEVELS } from '../../levels/levelData'

interface Shard {
  pos: THREE.Vector3
  vel: THREE.Vector3
  rot: THREE.Euler
  rotVel: THREE.Vector3
  isAccent: boolean
}

export function PaperPlane() {
  const planeRef = useRef<THREE.Group>(null!)
  const shadowRef = useRef<THREE.Mesh>(null!)
  const shardsRef = useRef<THREE.Group>(null!)
  const {
    status,
    currentLevel,
    selectedSkin,
    boostTimer,
    updraftForce,
    inTunnel,
    photoMode,
    planePosition,
    setStatus,
    triggerRoll,
    toggleCamera,
    togglePhotoMode,
    updateTelemetry,
  } = useGameStore()

  const skin = useMemo(
    () => PLANE_SKINS.find((s) => s.id === selectedSkin) || PLANE_SKINS[0],
    [selectedSkin]
  )

  const speed = useRef(24)
  const pitch = useRef(0)
  const yaw = useRef(0)
  const roll = useRef(0)
  const barrelProgress = useRef(0)
  const barrelDirection = useRef(1)
  const keys = useRef<{ [key: string]: boolean }>({})
  const touchDelta = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const [shards, setShards] = useState<Shard[]>([])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true
      if ((e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') && barrelProgress.current === 0) {
        barrelProgress.current = 0.01
        barrelDirection.current = keys.current['KeyD'] || keys.current['ArrowRight'] ? -1 : 1
        triggerRoll()
      }
      if (e.code === 'KeyC') toggleCamera()
      if (e.code === 'KeyP') togglePhotoMode()
    }
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false
    }

    let startX = 0
    let startY = 0
    const onTouchStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX
      startY = e.touches[0].clientY
    }
    const onTouchMove = (e: TouchEvent) => {
      touchDelta.current.x = THREE.MathUtils.clamp((e.touches[0].clientX - startX) / 80, -1, 1)
      touchDelta.current.y = THREE.MathUtils.clamp((e.touches[0].clientY - startY) / 80, -1, 1)
    }
    const onTouchEnd = () => {
      touchDelta.current = { x: 0, y: 0 }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('touchstart', onTouchStart)
    window.addEventListener('touchmove', onTouchMove)
    window.addEventListener('touchend', onTouchEnd)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [triggerRoll, toggleCamera, togglePhotoMode])

  useEffect(() => {
    if (status === 'playing' && planeRef.current) {
      planeRef.current.position.copy(planePosition)
      planeRef.current.rotation.set(0, 0, 0)
      speed.current = 24
      pitch.current = 0
      yaw.current = 0
      roll.current = 0
      barrelProgress.current = 0
      setShards([])
    } else if (status === 'crashed' && planeRef.current) {
      const origin = planeRef.current.position.clone()
      const generated: Shard[] = Array.from({ length: 55 }).map((_, i) => ({
        pos: origin.clone(),
        vel: new THREE.Vector3((Math.random() - 0.5) * 30, Math.random() * 18 + 5, (Math.random() - 0.5) * 30),
        rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        rotVel: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14),
        isAccent: i % 3 === 0,
      }))
      setShards(generated)
    }
  }, [status])

  const { mainBodyGeo, wingTipsGeo, shardGeo } = useMemo(() => {
    const body = new THREE.BufferGeometry()
    const bodyVertices = new Float32Array([
      0, 0.05, -1.8, -0.95, 0.12, 0.8, -0.12, -0.05, 0.9,
      0, 0.05, -1.8, 0.12, -0.05, 0.9, 0.95, 0.12, 0.8,
      0, 0.05, -1.8, -0.12, -0.05, 0.9, 0, -0.45, 0.7,
      0, 0.05, -1.8, 0, -0.45, 0.7, 0.12, -0.05, 0.9,
    ])
    body.setAttribute('position', new THREE.BufferAttribute(bodyVertices, 3))
    body.computeVertexNormals()

    const tips = new THREE.BufferGeometry()
    const tipVertices = new Float32Array([
      -0.4, 0.08, -0.6, -1.35, 0.35, 0.95, -0.95, 0.12, 0.8,
      0.4, 0.08, -0.6, 0.95, 0.12, 0.8, 1.35, 0.35, 0.95,
    ])
    tips.setAttribute('position', new THREE.BufferAttribute(tipVertices, 3))
    tips.computeVertexNormals()

    const sGeo = new THREE.BufferGeometry()
    const sVertices = new Float32Array([0, 0.35, 0, -0.35, -0.25, 0.1, 0.35, -0.25, -0.1])
    sGeo.setAttribute('position', new THREE.BufferAttribute(sVertices, 3))
    sGeo.computeVertexNormals()

    return { mainBodyGeo: body, wingTipsGeo: tips, shardGeo: sGeo }
  }, [])

  useFrame((_, delta) => {
    if (photoMode) return

    if (status === 'crashed' && shardsRef.current) {
      shardsRef.current.children.forEach((child, idx) => {
        const s = shards[idx]
        if (!s) return
        s.vel.y -= 28 * delta
        s.pos.addScaledVector(s.vel, delta)
        child.position.copy(s.pos)
        child.rotation.x += s.rotVel.x * delta
        child.rotation.y += s.rotVel.y * delta
        child.rotation.z += s.rotVel.z * delta
      })
      return
    }

    if (!planeRef.current) return

    if (status === 'menu') {
      const t = performance.now() * 0.001
      planeRef.current.position.set(Math.sin(t) * 3.5, 24 + Math.cos(t * 2) * 0.9, 0)
      planeRef.current.rotation.set(Math.sin(t * 2) * 0.08, 0, Math.cos(t) * 0.25)
      if (shadowRef.current) {
        shadowRef.current.position.set(planeRef.current.position.x, 0.12, planeRef.current.position.z)
      }
      updateTelemetry(planeRef.current.position, planeRef.current.quaternion, 24, false, delta)
      return
    }

    if (status !== 'playing') return

    const up = keys.current['KeyW'] || keys.current['ArrowUp'] || touchDelta.current.y < -0.2
    const down = keys.current['KeyS'] || keys.current['ArrowDown'] || touchDelta.current.y > 0.2
    const left = keys.current['KeyA'] || keys.current['ArrowLeft'] || touchDelta.current.x < -0.2
    const right = keys.current['KeyD'] || keys.current['ArrowRight'] || touchDelta.current.x > 0.2

    const turnSpeed = 2.05 * delta
    if (up) pitch.current = Math.min(pitch.current + turnSpeed, Math.PI / 3)
    if (down) pitch.current = Math.max(pitch.current - turnSpeed, -Math.PI / 2.5)
    if (!up && !down) pitch.current = THREE.MathUtils.lerp(pitch.current, -0.05, delta * 1.4)

    let targetRoll = 0
    if (left) {
      yaw.current += turnSpeed * 1.3
      targetRoll = 0.75
    }
    if (right) {
      yaw.current -= turnSpeed * 1.3
      targetRoll = -0.75
    }

    roll.current = THREE.MathUtils.lerp(roll.current, targetRoll, delta * 6)

    let extraRoll = 0
    const isRolling = barrelProgress.current > 0
    if (isRolling) {
      barrelProgress.current += delta * 2.4
      if (barrelProgress.current >= 1) barrelProgress.current = 0
      else extraRoll = barrelProgress.current * Math.PI * 2 * barrelDirection.current
    }

    planeRef.current.rotation.set(pitch.current, yaw.current, roll.current + extraRoll, 'YXZ')

    const isEndless = LEVELS[currentLevel]?.isEndless
    const endlessBonus = isEndless ? Math.min(18, Math.abs(planeRef.current.position.z) / 250) : 0
    const gravityEffect = -Math.sin(pitch.current) * 21 * delta
    const maxSpeed = (inTunnel ? 82 : boostTimer > 0 ? 68 : 48) + endlessBonus
    const minSpeed = (inTunnel ? 75 : boostTimer > 0 ? 40 : 15) + endlessBonus * 0.6

    if (inTunnel) {
      speed.current = THREE.MathUtils.lerp(speed.current, 80 + endlessBonus, delta * 8)
    } else if (boostTimer > 0) {
      speed.current = THREE.MathUtils.lerp(speed.current, 64 + endlessBonus, delta * 5)
    } else {
      speed.current = THREE.MathUtils.clamp(speed.current + gravityEffect, minSpeed, maxSpeed)
    }

    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(planeRef.current.quaternion)
    planeRef.current.position.addScaledVector(forward, speed.current * delta)

    if (isRolling) {
      const side = new THREE.Vector3(-barrelDirection.current, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw.current)
      planeRef.current.position.addScaledVector(side, 14 * delta)
    }

    if (updraftForce > 0) planeRef.current.position.y += updraftForce * delta

    // Actualizar sombra dinámica en el suelo
    if (shadowRef.current) {
      const h = Math.max(0.1, planeRef.current.position.y)
      shadowRef.current.position.set(planeRef.current.position.x, 0.12, planeRef.current.position.z)
      const s = THREE.MathUtils.clamp(1.6 - h * 0.015, 0.35, 1.6)
      shadowRef.current.scale.set(s, s, 1)
    }

    if (planeRef.current.position.y <= 0.4) {
      setStatus('crashed')
      return
    }

    updateTelemetry(planeRef.current.position, planeRef.current.quaternion, speed.current, isRolling, delta)
  })

  return (
    <>
      {status !== 'crashed' && (
        <>
          <group ref={planeRef} position={[0, 24, 0]}>
            <Trail
              width={inTunnel || boostTimer > 0 ? 1.2 : 0.45}
              length={inTunnel || boostTimer > 0 ? 14 : 7}
              color={skin.trailColor}
              attenuation={(t) => t * t}
            >
              <mesh geometry={mainBodyGeo} castShadow>
                <meshStandardMaterial
                  color={skin.bodyColor}
                  side={THREE.DoubleSide}
                  roughness={skin.roughness}
                  metalness={skin.metalness}
                />
              </mesh>
            </Trail>
            <mesh geometry={wingTipsGeo} castShadow>
              <meshStandardMaterial
                color={skin.wingColor}
                side={THREE.DoubleSide}
                roughness={skin.roughness}
                metalness={skin.metalness}
              />
            </mesh>
          </group>

          {/* Sombra proyectada en el terreno */}
          <mesh ref={shadowRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, 0]}>
            <circleGeometry args={[1.6, 20]} />
            <meshBasicMaterial color="#000000" transparent opacity={0.32} />
          </mesh>
        </>
      )}

      {status === 'crashed' && (
        <group ref={shardsRef}>
          {shards.map((s, i) => (
            <mesh key={i} geometry={shardGeo} position={s.pos} rotation={s.rot}>
              <meshStandardMaterial color={s.isAccent ? skin.wingColor : skin.bodyColor} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
      )}
    </>
  )
}