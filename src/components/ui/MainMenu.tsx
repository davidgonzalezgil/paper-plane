import { useState } from 'react'
import { useGameStore } from '../../store/useGameStore'
import { LEVELS } from '../../levels/levelData'
import { PLANE_SKINS } from '../../levels/planeSkins'
import { soundEngine } from '../../utils/soundEngine'

const WORLD_THEMES: Record<number, { icon: string; gradient: string }> = {
  0: { icon: '🌿', gradient: 'linear-gradient(135deg, #0ea5e9 0%, #22c55e 100%)' },
  1: { icon: '🏜️', gradient: 'linear-gradient(135deg, #f59e0b 0%, #b45309 100%)' },
  2: { icon: '❄️', gradient: 'linear-gradient(135deg, #38bdf8 0%, #1d4ed8 100%)' },
  3: { icon: '🌃', gradient: 'linear-gradient(135deg, #312e81 0%, #db2777 100%)' },
  4: { icon: '☁️', gradient: 'linear-gradient(135deg, #0284c7 0%, #34d399 100%)' },
  5: { icon: '🌋', gradient: 'linear-gradient(135deg, #dc2626 0%, #1c1917 100%)' },
  6: { icon: '🏝️', gradient: 'linear-gradient(135deg, #f59e0b 0%, #10b981 100%)' },
  7: { icon: '🌸', gradient: 'linear-gradient(135deg, #f472b6 0%, #e11d48 100%)' },
  8: { icon: '🍄', gradient: 'linear-gradient(135deg, #6d28d9 0%, #06b6d4 100%)' },
  9: { icon: '🍬', gradient: 'linear-gradient(135deg, #ec4899 0%, #facc15 100%)' },
  10: { icon: '🏛️', gradient: 'linear-gradient(135deg, #0284c7 0%, #2dd4bf 100%)' },
  11: { icon: '♾️', gradient: 'linear-gradient(135deg, #4f46e5 0%, #0f172a 100%)' },
}

export function MainMenu() {
  const { status, selectedSkin, highScores, stars, foundCranes, setSkin, startGame } = useGameStore()
  const [screen, setScreen] = useState<'cover' | 'select'>('cover')

  if (status !== 'menu') return null

  const totalStars = Object.values(stars).reduce((acc, val) => acc + val, 0)

  const handleEnterSelect = () => {
    soundEngine.unlock()
    soundEngine.playCollect(2)
    setScreen('select')
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 20,
        display: 'flex',
        flexDirection: 'column',
        background: screen === 'cover' ? 'rgba(15, 23, 42, 0.32)' : 'rgba(15, 23, 42, 0.78)',
        color: '#ffffff',
        padding: '28px',
        overflowY: 'auto',
      }}
    >
      {/* PORTADA LIMPIA */}
      {screen === 'cover' && (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            gap: '28px',
          }}
        >
          <h1
            style={{
              fontSize: 'clamp(3.6rem, 8vw, 6.2rem)',
              fontWeight: 900,
              lineHeight: 0.95,
              letterSpacing: '-2px',
              textShadow: '0 6px 20px rgba(0, 0, 0, 0.45)',
            }}
          >
            ORIGAMI GLIDE
          </h1>

          <button
            onClick={handleEnterSelect}
            className="btn-start"
            style={{
              padding: '18px 52px',
              fontSize: '1.35rem',
              fontWeight: 900,
              letterSpacing: '1px',
              borderRadius: '999px',
              border: 'none',
              cursor: 'pointer',
              background: '#facc15',
              color: '#0f172a',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.35)',
            }}
          >
            INICIAR
          </button>
        </div>
      )}

      {/* SELECTOR DE NIVELES LIMPIO */}
      {screen === 'select' && (
        <div
          style={{
            maxWidth: '1150px',
            width: '100%',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <button
                onClick={() => setScreen('cover')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.25)',
                  background: 'rgba(15, 23, 42, 0.6)',
                  color: '#ffffff',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ← Volver
              </button>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 900 }}>Niveles</h2>
              <span style={{ fontSize: '0.9rem', color: '#facc15', fontWeight: 700 }}>
                ⭐ {totalStars}/{LEVELS.length * 3}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {PLANE_SKINS.map((skin) => {
                const active = selectedSkin === skin.id
                const unlocked = skin.requiredCranes
                  ? foundCranes.length >= skin.requiredCranes
                  : totalStars >= skin.requiredStars
                return (
                  <button
                    key={skin.id}
                    disabled={!unlocked}
                    onClick={() => unlocked && setSkin(skin.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 12px',
                      borderRadius: '10px',
                      cursor: unlocked ? 'pointer' : 'not-allowed',
                      opacity: unlocked ? 1 : 0.45,
                      border: active ? '2px solid #facc15' : '1px solid rgba(255,255,255,0.2)',
                      background: 'rgba(15, 23, 42, 0.7)',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                    }}
                  >
                    <span
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        background: skin.wingColor,
                      }}
                    />
                    <span>{skin.name}</span>
                    {!unlocked && (
                      <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                        🔒{skin.requiredCranes ? `${skin.requiredCranes}🦢` : `${skin.requiredStars}⭐`}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '18px',
            }}
          >
            {LEVELS.map((lvl) => {
              const theme = WORLD_THEMES[lvl.id] || WORLD_THEMES[0]
              const best = highScores[lvl.id]
              const levelStars = stars[lvl.id] || 0

              return (
                <div
                  key={lvl.id}
                  className="world-card"
                  onClick={() => startGame(lvl.id)}
                  style={{
                    cursor: 'pointer',
                    borderRadius: '18px',
                    overflow: 'hidden',
                    background: '#0f172a',
                    border: '2px solid rgba(255, 255, 255, 0.16)',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div
                    style={{
                      height: '115px',
                      background: theme.gradient,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <span style={{ fontSize: '3.6rem' }}>{theme.icon}</span>
                  </div>

                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{lvl.name}</h3>
                      <span style={{ fontSize: '0.95rem' }}>
                        {'⭐'.repeat(levelStars)}
                        {'☆'.repeat(3 - levelStars)}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.85rem',
                        opacity: 0.75,
                      }}
                    >
                      <span>{lvl.difficulty}</span>
                      <span>{best !== undefined ? `Récord: ${best}` : lvl.isEndless ? 'Infinito' : `${Math.abs(lvl.goalZ)} m`}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}