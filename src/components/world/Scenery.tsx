import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/useGameStore'

function seededValue(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

function SkyCreatures({ count = 25, color = '#ffffff', spreadZ = 1800 }: { count?: number; color?: string; spreadZ?: number }) {
  const groupRef = useRef<THREE.Group>(null!)
  const birds = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => ({
      x: (seededValue(i * 6 + 1) - 0.5) * 140,
      y: 25 + seededValue(i * 6 + 2) * 55,
      z: -50 - seededValue(i * 6 + 3) * spreadZ,
      speed: 8 + seededValue(i * 6 + 4) * 10,
      phase: seededValue(i * 6 + 5) * Math.PI * 2,
      scale: 0.7 + seededValue(i * 6 + 6) * 0.7,
      id: i,
    }))
  }, [count, spreadZ])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    groupRef.current.children.forEach((bird, i) => {
      const data = birds[i]
      if (!data) return
      bird.position.x += Math.sin(t * 0.5 + data.phase) * delta * 6
      bird.position.z += delta * data.speed
      if (bird.position.z > 40) bird.position.z = -spreadZ

      const leftWing = bird.children[0]
      const rightWing = bird.children[1]
      if (leftWing && rightWing) {
        const flap = Math.sin(t * 10 + data.phase) * 0.55
        leftWing.rotation.z = flap
        rightWing.rotation.z = -flap
      }
    })
  })

  return (
    <group ref={groupRef}>
      {birds.map((b) => (
        <group key={b.id} position={[b.x, b.y, b.z]} scale={b.scale}>
          <mesh position={[-0.6, 0, 0]} rotation={[0, 0, 0.2]}>
            <boxGeometry args={[1.2, 0.08, 0.45]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <mesh position={[0.6, 0, 0]} rotation={[0, 0, -0.2]}>
            <boxGeometry args={[1.2, 0.08, 0.45]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function HotAirBalloons() {
  const groupRef = useRef<THREE.Group>(null!)
  const balloons = useMemo(
    () => [
      { pos: [-55, 65, -220] as [number, number, number], color: '#ef4444', stripe: '#facc15' },
      { pos: [65, 78, -460] as [number, number, number], color: '#3b82f6', stripe: '#ffffff' },
      { pos: [-70, 72, -740] as [number, number, number], color: '#a855f7', stripe: '#f472b6' },
      { pos: [58, 85, -1050] as [number, number, number], color: '#f97316', stripe: '#fef08a' },
    ],
    []
  )

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    groupRef.current.children.forEach((b, i) => {
      b.position.y = balloons[i].pos[1] + Math.sin(t * 0.8 + i) * 4
    })
  })

  return (
    <group ref={groupRef}>
      {balloons.map((b, i) => (
        <group key={i} position={b.pos}>
          <mesh position={[0, 6, 0]}>
            <sphereGeometry args={[8, 12, 12]} />
            <meshStandardMaterial color={b.color} roughness={0.6} />
          </mesh>
          <mesh position={[0, 6, 0]}>
            <cylinderGeometry args={[8.1, 8.1, 3.5, 12]} />
            <meshStandardMaterial color={b.stripe} roughness={0.6} />
          </mesh>
          <mesh position={[0, -6.5, 0]}>
            <boxGeometry args={[3, 2.4, 3]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Windmills() {
  const bladesRefs = useRef<(THREE.Group | null)[]>([])
  const spots = useMemo(
    () => [
      { pos: [-45, 0, -160] as [number, number, number], rotY: 0.4 },
      { pos: [48, 0, -420] as [number, number, number], rotY: -0.5 },
      { pos: [-52, 0, -860] as [number, number, number], rotY: 0.3 },
    ],
    []
  )

  useFrame((_, delta) => {
    bladesRefs.current.forEach((b) => {
      if (b) b.rotation.z += delta * 1.4
    })
  })

  return (
    <group>
      {spots.map((s, i) => (
        <group key={i} position={s.pos} rotation={[0, s.rotY, 0]}>
          <mesh position={[0, 14, 0]}>
            <cylinderGeometry args={[3.2, 5.5, 28, 8]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 30, 0]}>
            <coneGeometry args={[4, 6, 8]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
          <group
            ref={(el) => {
              bladesRefs.current[i] = el
            }}
            position={[0, 26, 4.2]}
          >
            <mesh>
              <boxGeometry args={[1.4, 24, 0.4]} />
              <meshStandardMaterial color="#fef3c7" />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <boxGeometry args={[1.4, 24, 0.4]} />
              <meshStandardMaterial color="#fef3c7" />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  )
}

function CyberTraffic() {
  const groupRef = useRef<THREE.Group>(null!)
  const cars = useMemo(() => {
    return Array.from({ length: 28 }).map((_, i) => ({
      x: (i % 2 === 0 ? -1 : 1) * (35 + seededValue(i * 4 + 1) * 80),
      y: 25 + seededValue(i * 4 + 2) * 85,
      z: -seededValue(i * 4 + 3) * 1900,
      speed: (i % 2 === 0 ? 1 : -1) * (45 + seededValue(i * 4 + 4) * 35),
      color: i % 2 === 0 ? '#06b6d4' : '#f43f5e',
    }))
  }, [])

  useFrame((_, delta) => {
    if (!groupRef.current) return
    groupRef.current.children.forEach((car, i) => {
      const data = cars[i]
      car.position.z += data.speed * delta
      if (car.position.z > 60) car.position.z = -1900
      if (car.position.z < -1900) car.position.z = 60
    })
  })

  return (
    <group ref={groupRef}>
      {cars.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]}>
          <mesh>
            <boxGeometry args={[2.2, 0.9, 5.5]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0, 0, c.speed > 0 ? 2.8 : -2.8]}>
            <boxGeometry args={[1.8, 0.4, 0.3]} />
            <meshStandardMaterial color={c.color} emissive={c.color} emissiveIntensity={2} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function VolcanoEnvironment() {
  const volcanoes = useMemo(
    () => [
      { pos: [-140, 0, -350] as [number, number, number], scale: 1.3 },
      { pos: [155, 0, -750] as [number, number, number], scale: 1.5 },
      { pos: [-150, 0, -1200] as [number, number, number], scale: 1.4 },
    ],
    []
  )

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.15, -950]}>
        <planeGeometry args={[28, 2200]} />
        <meshStandardMaterial color="#ea580c" emissive="#dc2626" emissiveIntensity={1.3} />
      </mesh>
      {volcanoes.map((v, i) => (
        <group key={i} position={v.pos} scale={v.scale}>
          <mesh position={[0, 65, 0]}>
            <coneGeometry args={[95, 130, 10]} />
            <meshStandardMaterial color="#1c1917" roughness={0.95} />
          </mesh>
          <mesh position={[0, 128, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[24, 10]} />
            <meshStandardMaterial color="#facc15" emissive="#ea580c" emissiveIntensity={2} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function SkyIslandsDecor() {
  const islands = useMemo(
    () => [
      { pos: [-85, 45, -260] as [number, number, number], size: 28 },
      { pos: [90, 65, -580] as [number, number, number], size: 34 },
      { pos: [-95, 55, -950] as [number, number, number], size: 30 },
    ],
    []
  )

  return (
    <group>
      {islands.map((isl, i) => (
        <group key={i} position={isl.pos}>
          <mesh position={[0, -15, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[isl.size, 36, 6]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
          <mesh position={[0, 3, 0]}>
            <cylinderGeometry args={[isl.size, isl.size * 0.95, 4, 6]} />
            <meshStandardMaterial color="#22c55e" />
          </mesh>
          <mesh position={[isl.size * 0.85, -45, 0]}>
            <boxGeometry args={[4, 95, 10]} />
            <meshStandardMaterial color="#7dd3fc" emissive="#38bdf8" emissiveIntensity={0.5} transparent opacity={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function EndlessMegastructures() {
  const ringsRef = useRef<THREE.Group>(null!)
  const { planePosition } = useGameStore()

  useFrame((_, delta) => {
    if (!ringsRef.current) return
    ringsRef.current.children.forEach((r, i) => {
      r.rotation.z += delta * (i % 2 === 0 ? 0.35 : -0.35)
      if (r.position.z > planePosition.z + 120) {
        r.position.z -= 1600
      }
    })
  })

  return (
    <group ref={ringsRef}>
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[0, 40, -200 - i * 240]}>
          <torusGeometry args={[110, 4.5, 8, 28]} />
          <meshStandardMaterial color="#4f46e5" emissive="#6366f1" emissiveIntensity={0.8} wireframe={i % 2 === 1} />
        </mesh>
      ))}
    </group>
  )
}

export function Scenery() {
  const currentLevel = useGameStore((state) => state.currentLevel)
  const status = useGameStore((state) => state.status)
  const isMenu = status === 'menu'

  const props = useMemo(() => {
    const list: { x: number; z: number; scale: number; rotY: number; variant: number }[] = []
    for (let i = 0; i < 220; i++) {
      const side = i % 2 === 0 ? -1 : 1
      const x = side * (34 + seededValue(i * 5 + 1) * 170)
      const z = -20 - seededValue(i * 5 + 2) * 1900
      const scale = 0.8 + seededValue(i * 5 + 3) * 2.0
      const rotY = seededValue(i * 5 + 4) * Math.PI * 2
      const variant = i % 3
      list.push({ x, z, scale, rotY, variant })
    }
    return list
  }, [])

  const visibleProps = useMemo(() => (isMenu ? props.slice(0, 35) : props), [isMenu, props])

  const clouds = useMemo(() => {
    return Array.from({ length: 35 }).map((_, i) => ({
      x: (seededValue(i * 4 + 1001) - 0.5) * 350,
      y: 75 + seededValue(i * 4 + 1002) * 60,
      z: -40 - seededValue(i * 4 + 1003) * 1900,
      scale: 1.8 + seededValue(i * 4 + 1004) * 2.2,
      id: i,
    }))
  }, [])

  return (
    <group>
      {!isMenu && currentLevel !== 3 && currentLevel !== 5 && currentLevel !== 8 && currentLevel !== 11 && (
        <group>
          {clouds.map((c) => (
            <group key={c.id} position={[c.x, c.y, c.z]} scale={c.scale}>
              <mesh>
                <dodecahedronGeometry args={[6, 0]} />
                <meshStandardMaterial color="#ffffff" roughness={0.9} />
              </mesh>
              <mesh position={[5, -1, 1]}>
                <dodecahedronGeometry args={[4.5, 0]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.9} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* NIVEL 0: VALLE ESMERALDA */}
      {currentLevel === 0 && (
        <>
          <HotAirBalloons />
          <Windmills />
          {!isMenu && <SkyCreatures count={25} color="#ffffff" />}
          {visibleProps.map((p, i) => (
            <group key={i} position={[p.x, 0, p.z]} scale={p.scale} rotation={[0, p.rotY, 0]}>
              {p.variant === 0 ? (
                <>
                  <mesh position={[0, 3.5, 0]}>
                    <cylinderGeometry args={[0.7, 1.1, 7, 6]} />
                    <meshStandardMaterial color="#78350f" />
                  </mesh>
                  <mesh position={[0, 9.5, 0]}>
                    <dodecahedronGeometry args={[4.5, 0]} />
                    <meshStandardMaterial color="#16a34a" />
                  </mesh>
                </>
              ) : p.variant === 1 ? (
                <>
                  <mesh position={[0, 4, 0]}>
                    <cylinderGeometry args={[0.3, 0.4, 8, 5]} />
                    <meshStandardMaterial color="#15803d" />
                  </mesh>
                  <mesh position={[0, 8, 0]} rotation={[0.4, 0, 0]}>
                    <cylinderGeometry args={[2.2, 2.2, 0.5, 8]} />
                    <meshStandardMaterial color="#facc15" />
                  </mesh>
                </>
              ) : (
                <mesh position={[0, 1.8, 0]}>
                  <dodecahedronGeometry args={[2.8, 0]} />
                  <meshStandardMaterial color="#64748b" />
                </mesh>
              )}
            </group>
          ))}
        </>
      )}

      {/* NIVEL 1: EGIPTO */}
      {currentLevel === 1 && (
        <>
          {!isMenu && <SkyCreatures count={20} color="#78350f" />}
          {visibleProps.map((p, i) => (
            <group key={i} position={[p.x, 0, p.z]} scale={p.scale} rotation={[0, p.rotY, 0]}>
              {p.variant === 0 ? (
                <>
                  <mesh position={[0, 6, 0]}>
                    <cylinderGeometry args={[0.5, 1.0, 12, 6]} />
                    <meshStandardMaterial color="#92400e" />
                  </mesh>
                  <mesh position={[0, 12, 0]}>
                    <coneGeometry args={[4.5, 3, 6]} />
                    <meshStandardMaterial color="#15803d" />
                  </mesh>
                </>
              ) : p.variant === 1 ? (
                <mesh position={[0, 9, 0]}>
                  <cylinderGeometry args={[1.1, 1.8, 18, 4]} />
                  <meshStandardMaterial color="#d97706" />
                </mesh>
              ) : (
                <mesh position={[0, 2, 0]} scale={[2.5, 0.7, 2]}>
                  <dodecahedronGeometry args={[5, 0]} />
                  <meshStandardMaterial color="#fbbf24" roughness={0.95} />
                </mesh>
              )}
            </group>
          ))}
        </>
      )}

      {/* NIVEL 2: POLO NORTE */}
      {currentLevel === 2 && (
        <>
          <mesh position={[0, 115, -900]} rotation={[0.2, 0, 0]}>
            <planeGeometry args={[900, 65]} />
            <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={1.2} transparent opacity={0.38} side={THREE.DoubleSide} />
          </mesh>
          {visibleProps.map((p, i) => (
            <group key={i} position={[p.x, 0, p.z]} scale={p.scale} rotation={[0, p.rotY, 0]}>
              {p.variant === 0 ? (
                <>
                  <mesh position={[0, 3, 0]}>
                    <cylinderGeometry args={[0.7, 1, 6, 6]} />
                    <meshStandardMaterial color="#451a03" />
                  </mesh>
                  <mesh position={[0, 10, 0]}>
                    <coneGeometry args={[5, 12, 6]} />
                    <meshStandardMaterial color="#14532d" />
                  </mesh>
                </>
              ) : p.variant === 1 ? (
                <>
                  <mesh position={[0, 2.2, 0]}>
                    <sphereGeometry args={[2.4, 8, 8]} />
                    <meshStandardMaterial color="#ffffff" />
                  </mesh>
                  <mesh position={[0, 5.4, 0]}>
                    <sphereGeometry args={[1.6, 8, 8]} />
                    <meshStandardMaterial color="#ffffff" />
                  </mesh>
                </>
              ) : (
                <mesh position={[0, 3, 0]}>
                  <boxGeometry args={[6, 6, 6]} />
                  <meshStandardMaterial color={i % 2 === 0 ? '#dc2626' : '#2563eb'} />
                </mesh>
              )}
            </group>
          ))}
        </>
      )}

      {/* NIVEL 3: METRÓPOLI NEÓN */}
      {currentLevel === 3 && (
        <>
          {!isMenu && <CyberTraffic />}
          {visibleProps.map((p, i) => {
            const h = 30 + p.scale * 48
            const neonColor = i % 3 === 0 ? '#ec4899' : i % 3 === 1 ? '#06b6d4' : '#a855f7'
            return (
              <group key={i} position={[p.x, 0, p.z]}>
                <mesh position={[0, h / 2, 0]}>
                  <boxGeometry args={[16, h, 16]} />
                  <meshStandardMaterial color="#090d16" roughness={0.3} />
                </mesh>
                <mesh position={[p.x > 0 ? -8.1 : 8.1, h / 2, 0]}>
                  <boxGeometry args={[0.4, h * 0.9, 1.2]} />
                  <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={1.8} />
                </mesh>
              </group>
            )
          })}
        </>
      )}

      {/* NIVEL 4: ISLAS DEL CIELO */}
      {currentLevel === 4 && (
        <>
          <SkyIslandsDecor />
          {!isMenu && <SkyCreatures count={25} color="#f8fafc" />}
        </>
      )}

      {/* NIVEL 5: VOLCÁN MAGMA */}
      {currentLevel === 5 && (
        <>
          <VolcanoEnvironment />
          {!isMenu && <SkyCreatures count={20} color="#1c1917" />}
          {visibleProps.map((p, i) => (
            <group key={i} position={[p.x, 0, p.z]} scale={p.scale} rotation={[0.2, p.rotY, 0.15]}>
              <mesh position={[0, 7, 0]}>
                <octahedronGeometry args={[4.5, 0]} />
                <meshStandardMaterial
                  color={p.variant === 0 ? '#dc2626' : '#292524'}
                  emissive={p.variant === 0 ? '#ea580c' : '#000000'}
                  emissiveIntensity={p.variant === 0 ? 1.2 : 0}
                  roughness={0.2}
                />
              </mesh>
            </group>
          ))}
        </>
      )}

      {/* NIVEL 6: ATARDECER TROPICAL (COMO LA IMAGEN) */}
      {currentLevel === 6 && (
        <>
          {/* Sol gigante dorado en el horizonte */}
          <mesh position={[0, 95, -1950]}>
            <circleGeometry args={[160, 24]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
          {!isMenu && <SkyCreatures count={22} color="#fef3c7" />}
          {visibleProps.map((p, i) => (
            <group key={i} position={[p.x, 0, p.z]} scale={p.scale} rotation={[0, p.rotY, 0]}>
              {/* Islote de arena dorada bajo cada palmera o roca */}
              <mesh position={[0, 0.8, 0]} scale={[2.4, 0.45, 2.2]}>
                <dodecahedronGeometry args={[5.5, 0]} />
                <meshStandardMaterial color="#fbbf24" roughness={0.85} />
              </mesh>
              {p.variant !== 2 ? (
                /* Palmera tropical inclinada */
                <group rotation={[0.14, 0, 0.08]}>
                  <mesh position={[0, 7, 0]}>
                    <cylinderGeometry args={[0.45, 0.95, 14, 6]} />
                    <meshStandardMaterial color="#78350f" />
                  </mesh>
                  {[0, 1.05, 2.1, 3.15, 4.2, 5.25].map((ang, idx) => (
                    <mesh key={idx} position={[0, 14, 0]} rotation={[0.55, ang, 0]}>
                      <boxGeometry args={[1.6, 0.25, 7.2]} />
                      <meshStandardMaterial color="#65a30d" />
                    </mesh>
                  ))}
                </group>
              ) : (
                /* Roca rosada low-poly */
                <mesh position={[0, 5, 0]}>
                  <dodecahedronGeometry args={[5.5, 0]} />
                  <meshStandardMaterial color="#c08497" roughness={0.75} />
                </mesh>
              )}
            </group>
          ))}
        </>
      )}

      {/* NIVEL 7: TEMPLOS SAKURA */}
      {currentLevel === 7 && (
        <>
          {!isMenu && <SkyCreatures count={22} color="#ffffff" />}
          {visibleProps.map((p, i) => (
            <group key={i} position={[p.x, 0, p.z]} scale={p.scale} rotation={[0, p.rotY, 0]}>
              {p.variant !== 2 ? (
                <>
                  {/* Cerezo en flor rosa */}
                  <mesh position={[0, 4, 0]}>
                    <cylinderGeometry args={[0.7, 1.2, 8, 6]} />
                    <meshStandardMaterial color="#451a03" />
                  </mesh>
                  <mesh position={[0, 10, 0]}>
                    <dodecahedronGeometry args={[5.2, 0]} />
                    <meshStandardMaterial color="#f472b6" />
                  </mesh>
                  <mesh position={[2.2, 8.5, 1.5]}>
                    <dodecahedronGeometry args={[3.5, 0]} />
                    <meshStandardMaterial color="#fbcfe8" />
                  </mesh>
                </>
              ) : (
                /* Linterna de piedra japonesa */
                <mesh position={[0, 4, 0]}>
                  <cylinderGeometry args={[1.5, 2, 8, 6]} />
                  <meshStandardMaterial color="#94a3b8" />
                </mesh>
              )}
            </group>
          ))}
        </>
      )}

      {/* NIVEL 8: BOSQUE BIOLUMINISCENTE */}
      {currentLevel === 8 && (
        <>
          {visibleProps.map((p, i) => {
            const capColor = i % 3 === 0 ? '#a855f7' : i % 3 === 1 ? '#06b6d4' : '#ec4899'
            return (
              <group key={i} position={[p.x, 0, p.z]} scale={p.scale}>
                <mesh position={[0, 4, 0]}>
                  <cylinderGeometry args={[0.8, 1.3, 8, 6]} />
                  <meshStandardMaterial color="#e2e8f0" />
                </mesh>
                <mesh position={[0, 8.5, 0]}>
                  <coneGeometry args={[5.2, 4, 8]} />
                  <meshStandardMaterial color={capColor} emissive={capColor} emissiveIntensity={1.4} />
                </mesh>
              </group>
            )
          })}
        </>
      )}

      {/* NIVEL 9: REINO DE CARAMELO */}
      {currentLevel === 9 && (
        <>
          {visibleProps.map((p, i) => (
            <group key={i} position={[p.x, 0, p.z]} scale={p.scale} rotation={[0, p.rotY, 0]}>
              {p.variant === 0 ? (
                <>
                  {/* Piruleta gigante */}
                  <mesh position={[0, 5, 0]}>
                    <cylinderGeometry args={[0.35, 0.35, 10, 6]} />
                    <meshStandardMaterial color="#ffffff" />
                  </mesh>
                  <mesh position={[0, 11, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[4, 4, 1.2, 12]} />
                    <meshStandardMaterial color={i % 2 === 0 ? '#ef4444' : '#38bdf8'} />
                  </mesh>
                </>
              ) : (
                /* Cupcake / Pastelito */
                <>
                  <mesh position={[0, 2.5, 0]}>
                    <cylinderGeometry args={[3.5, 2.5, 5, 8]} />
                    <meshStandardMaterial color="#92400e" />
                  </mesh>
                  <mesh position={[0, 6, 0]}>
                    <sphereGeometry args={[3.6, 8, 8]} />
                    <meshStandardMaterial color="#f9a8d4" />
                  </mesh>
                </>
              )}
            </group>
          ))}
        </>
      )}

      {/* NIVEL 10: RUINAS DE ATLÁNTIDA */}
      {currentLevel === 10 && (
        <>
          {!isMenu && <SkyCreatures count={24} color="#38bdf8" />}
          {visibleProps.map((p, i) => (
            <group key={i} position={[p.x, 0, p.z]} scale={p.scale} rotation={[0, p.rotY, 0]}>
              {p.variant !== 2 ? (
                /* Columna griega rota */
                <mesh position={[0, 8, 0]}>
                  <cylinderGeometry args={[1.6, 1.8, 16, 8]} />
                  <meshStandardMaterial color="#e2e8f0" />
                </mesh>
              ) : (
                /* Coral brillante */
                <mesh position={[0, 3, 0]}>
                  <dodecahedronGeometry args={[3.8, 0]} />
                  <meshStandardMaterial color="#2dd4bf" emissive="#0d9488" emissiveIntensity={0.8} />
                </mesh>
              )}
            </group>
          ))}
        </>
      )}

      {/* NIVEL 11: HORIZONTE INFINITO */}
      {currentLevel === 11 && <EndlessMegastructures />}
    </group>
  )
}