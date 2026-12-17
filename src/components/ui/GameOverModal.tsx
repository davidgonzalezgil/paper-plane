import { useGameStore } from '../../store/useGameStore'
import { LEVELS } from '../../levels/levelData'

export function GameOverModal() {
  const { status, score, currentLevel, checkpointPos, resetLevel, startGame, setStatus } = useGameStore()

  if (status !== 'crashed' && status !== 'won') return null

  const level = LEVELS[currentLevel] || LEVELS[0]
  const isWon = status === 'won'
  const hasNextLevel = currentLevel + 1 < LEVELS.length
  const [s1, s2, s3] = level.starThresholds
  const earnedStars = score >= s3 ? 3 : score >= s2 ? 2 : score >= s1 || isWon ? 1 : 0

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(15, 23, 42, 0.68)',
        backdropFilter: 'blur(8px)',
        zIndex: 30,
        color: '#ffffff',
        padding: '20px',
      }}
    >
      <h2 style={{ fontSize: '3.2rem', fontWeight: 900, marginBottom: '0.4rem' }}>
        {isWon ? '¡Nivel Completado!' : level.isEndless ? '¡Fin del Vuelo Infinito!' : '¡Avión Estrellado!'}
      </h2>

      {(isWon || level.isEndless) && (
        <div style={{ fontSize: '2.5rem', marginBottom: '0.8rem' }}>
          {'⭐'.repeat(earnedStars)}
          {'☆'.repeat(3 - earnedStars)}
        </div>
      )}

      <p style={{ fontSize: '1.4rem', marginBottom: '2rem' }}>
        Puntuación final: <strong style={{ color: '#facc15' }}>{score} pts</strong>
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1rem' }}>
        {!isWon && checkpointPos && (
          <button
            onClick={() => resetLevel(true)}
            style={{
              padding: '0.95rem 1.8rem',
              fontSize: '1rem',
              fontWeight: 800,
              borderRadius: '12px',
              border: 'none',
              cursor: 'pointer',
              background: '#4ade80',
              color: '#0f172a',
            }}
          >
            🚩 Continuar desde Checkpoint
          </button>
        )}

        <button
          onClick={() => resetLevel(false)}
          style={{
            padding: '0.95rem 1.8rem',
            fontSize: '1rem',
            fontWeight: 800,
            borderRadius: '12px',
            border: 'none',
            cursor: 'pointer',
            background: '#ffffff',
            color: '#0f172a',
          }}
        >
          Reintentar desde Inicio
        </button>

        {isWon && hasNextLevel && (
          <button
            onClick={() => startGame(currentLevel + 1)}
            style={{
              padding: '0.95rem 1.8rem',
              fontSize: '1rem',
              fontWeight: 800,
              borderRadius: '12px',
              border: 'none',
              cursor: 'pointer',
              background: '#facc15',
              color: '#0f172a',
            }}
          >
            Siguiente Nivel →
          </button>
        )}

        <button
          onClick={() => setStatus('menu')}
          style={{
            padding: '0.95rem 1.8rem',
            fontSize: '1rem',
            fontWeight: 700,
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,0.4)',
            cursor: 'pointer',
            background: 'transparent',
            color: '#ffffff',
          }}
        >
          Menú Principal
        </button>
      </div>
    </div>
  )
}