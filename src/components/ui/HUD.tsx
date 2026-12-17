import { useState } from 'react'
import { useGameStore } from '../../store/useGameStore'
import { LEVELS } from '../../levels/levelData'
import { soundEngine } from '../../utils/soundEngine'

export function HUD() {
  const {
    status,
    score,
    combo,
    speed,
    boostTimer,
    magnetTimer,
    inTunnel,
    isRolling,
    photoMode,
    nearMissMessage,
    planePosition,
    currentLevel,
    setStatus,
    toggleCamera,
    togglePhotoMode,
  } = useGameStore()
  const [muted, setMuted] = useState(soundEngine.isMuted())

  if (status !== 'playing') return null

  const level = LEVELS[currentLevel] || LEVELS[0]
  const distanceMeters = Math.round(Math.abs(planePosition.z))
  const progress = level.isEndless
    ? 100
    : Math.min(100, Math.max(0, Math.round((distanceMeters / Math.abs(level.goalZ)) * 100)))
  const altitude = Math.max(0, Math.round(planePosition.y))
  const showSpeedLines = inTunnel || boostTimer > 0 || speed > 44

  return (
    <>
      {showSpeedLines && !photoMode && <div className="speed-lines" />}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          padding: '20px 28px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          zIndex: 10,
          pointerEvents: 'none',
          color: '#0f172a',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ background: 'rgba(255,255,255,0.9)', padding: '10px 18px', borderRadius: '12px', fontWeight: 700 }}>
              {level.name} • <strong>{score} pts</strong>
            </div>

            {combo > 1 && (
              <div
                className="pop-badge"
                style={{
                  background: '#facc15',
                  color: '#0f172a',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  fontWeight: 900,
                }}
              >
                COMBO x{combo}
              </div>
            )}
          </div>

          <div style={{ flex: 1, maxWidth: '320px', background: 'rgba(15,23,42,0.55)', padding: '8px 14px', borderRadius: '12px', color: '#ffffff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px' }}>
              <span>{level.isEndless ? 'DISTANCIA RECORRIDA' : 'PROGRESO META'}</span>
              <span>{level.isEndless ? `${distanceMeters} m` : `${progress}%`}</span>
            </div>
            {!level.isEndless && (
              <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.25)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${progress}%`, height: '100%', background: '#facc15', transition: 'width 0.15s ease-out' }} />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px', pointerEvents: 'auto' }}>
            <button
              onClick={togglePhotoMode}
              title="Modo Foto (Tecla P)"
              style={{
                padding: '10px 14px',
                borderRadius: '12px',
                border: 'none',
                background: photoMode ? '#facc15' : 'rgba(255,255,255,0.9)',
                color: '#0f172a',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              📸
            </button>

            <button
              onClick={toggleCamera}
              title="Cambiar Cámara (Tecla C)"
              style={{
                padding: '10px 14px',
                borderRadius: '12px',
                border: 'none',
                background: 'rgba(255,255,255,0.9)',
                color: '#0f172a',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              🎥
            </button>

            <button
              onClick={() => setMuted(soundEngine.toggleMute())}
              style={{
                padding: '10px 14px',
                borderRadius: '12px',
                border: 'none',
                background: 'rgba(255,255,255,0.9)',
                color: '#0f172a',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {muted ? '🔇' : '🔊'}
            </button>

            <button
              onClick={() => setStatus('menu')}
              style={{
                padding: '10px 16px',
                borderRadius: '12px',
                border: 'none',
                background: '#0f172a',
                color: '#ffffff',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Menú
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          {photoMode && (
            <div
              style={{
                background: 'rgba(15, 23, 42, 0.85)',
                color: '#facc15',
                padding: '10px 24px',
                borderRadius: '999px',
                fontWeight: 900,
                border: '1px solid #facc15',
              }}
            >
              📸 MODO FOTO ACTIVO — Pulsa P para continuar el vuelo
            </div>
          )}

          {nearMissMessage && !photoMode && (
            <div
              className="pop-badge"
              style={{
                background: 'linear-gradient(135deg, #f43f5e, #f59e0b)',
                color: '#ffffff',
                padding: '10px 24px',
                borderRadius: '999px',
                fontWeight: 900,
                fontSize: '1.1rem',
                boxShadow: '0 8px 20px rgba(244, 63, 94, 0.5)',
              }}
            >
              {nearMissMessage}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ background: 'rgba(255,255,255,0.9)', padding: '10px 18px', borderRadius: '12px', fontWeight: 700 }}>
            Altitud: {altitude} m
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '10px' }}>
              {inTunnel && (
                <div style={{ background: '#0ea5e9', color: '#ffffff', padding: '8px 18px', borderRadius: '12px', fontWeight: 900 }}>
                  🌪️ TÚNEL SUPERSÓNICO
                </div>
              )}
              {boostTimer > 0 && !inTunnel && (
                <div style={{ background: '#0284c7', color: '#ffffff', padding: '8px 18px', borderRadius: '12px', fontWeight: 800 }}>
                  ⚡ TURBO
                </div>
              )}
              {magnetTimer > 0 && (
                <div style={{ background: '#9333ea', color: '#ffffff', padding: '8px 18px', borderRadius: '12px', fontWeight: 800 }}>
                  🧲 IMÁN ({Math.ceil(magnetTimer)}s)
                </div>
              )}
              {isRolling && (
                <div style={{ background: '#e879f9', color: '#0f172a', padding: '8px 18px', borderRadius: '12px', fontWeight: 900 }}>
                  🌀 x2 PUNTOS
                </div>
              )}
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.5)', color: '#ffffff', padding: '6px 14px', borderRadius: '8px', fontSize: '0.78rem' }}>
              WASD: Volar • ESPACIO: Acrobacia • C: Cámara • P: Modo Foto
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.9)', padding: '10px 18px', borderRadius: '12px', fontWeight: 700 }}>
            {Math.round(speed * 3)} km/h
          </div>
        </div>
      </div>
    </>
  )
}