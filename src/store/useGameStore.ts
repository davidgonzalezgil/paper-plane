import { create } from 'zustand'
import * as THREE from 'three'
import { soundEngine } from '../utils/soundEngine'
import { LEVELS } from '../levels/levelData'

export type GameStatus = 'menu' | 'playing' | 'crashed' | 'won'

interface SavedProgress {
  highScores: Record<number, number>
  stars: Record<number, number>
  foundCranes: number[]
  selectedSkin: string
}

const loadProgress = (): SavedProgress => {
  try {
    const raw = localStorage.getItem('origami_glide_save')
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        highScores: parsed.highScores || {},
        stars: parsed.stars || {},
        foundCranes: parsed.foundCranes || [],
        selectedSkin: parsed.selectedSkin || 'coral',
      }
    }
  } catch {
    // ignore storage errors
  }
  return { highScores: {}, stars: {}, foundCranes: [], selectedSkin: 'coral' }
}

const saveProgress = (data: SavedProgress) => {
  try {
    localStorage.setItem('origami_glide_save', JSON.stringify(data))
  } catch {
    // ignore storage errors
  }
}

interface GameState {
  status: GameStatus
  currentLevel: number
  selectedSkin: string
  score: number
  combo: number
  comboTimer: number
  highScores: Record<number, number>
  stars: Record<number, number>
  foundCranes: number[]
  speed: number
  boostTimer: number
  magnetTimer: number
  updraftForce: number
  inTunnel: boolean
  isRolling: boolean
  firstPerson: boolean
  photoMode: boolean
  nearMissMessage: string | null
  checkpointPos: THREE.Vector3 | null
  planePosition: THREE.Vector3
  planeQuaternion: THREE.Quaternion
  setPreviewLevel: (level: number) => void
  setSkin: (skinId: string) => void
  toggleCamera: () => void
  togglePhotoMode: () => void
  startGame: (level?: number) => void
  resetLevel: (useCheckpoint?: boolean) => void
  setStatus: (status: GameStatus) => void
  addScore: (basePoints: number) => void
  discoverCrane: (levelId: number) => void
  triggerNearMiss: () => void
  triggerBoost: () => void
  triggerMagnet: () => void
  setInTunnel: (active: boolean) => void
  reachCheckpoint: (pos: THREE.Vector3) => void
  triggerRoll: () => void
  applyUpdraft: (delta: number) => void
  updateTelemetry: (pos: THREE.Vector3, quat: THREE.Quaternion, speed: number, isRolling: boolean, delta: number) => void
}

const initialSave = loadProgress()

export const useGameStore = create<GameState>((set, get) => ({
  status: 'menu',
  currentLevel: 0,
  selectedSkin: initialSave.selectedSkin,
  score: 0,
  combo: 1,
  comboTimer: 0,
  highScores: initialSave.highScores,
  stars: initialSave.stars,
  foundCranes: initialSave.foundCranes,
  speed: 24,
  boostTimer: 0,
  magnetTimer: 0,
  updraftForce: 0,
  inTunnel: false,
  isRolling: false,
  firstPerson: false,
  photoMode: false,
  nearMissMessage: null,
  checkpointPos: null,
  planePosition: new THREE.Vector3(0, 24, 0),
  planeQuaternion: new THREE.Quaternion(),

  setPreviewLevel: (level) => {
    if (get().status === 'menu') {
      soundEngine.setBiomeMusic(level, false)
      set({ currentLevel: level })
    }
  },

  setSkin: (skinId) => {
    set({ selectedSkin: skinId })
    const { highScores, stars, foundCranes } = get()
    saveProgress({ highScores, stars, foundCranes, selectedSkin: skinId })
  },

  toggleCamera: () => set((state) => ({ firstPerson: !state.firstPerson })),

  togglePhotoMode: () => {
    if (get().status === 'playing') {
      set((state) => ({ photoMode: !state.photoMode }))
    }
  },

  startGame: (level) => {
    soundEngine.unlock()
    const targetLevel = level !== undefined ? level : get().currentLevel
    soundEngine.setBiomeMusic(targetLevel, true)
    set({
      status: 'playing',
      currentLevel: targetLevel,
      score: 0,
      combo: 1,
      comboTimer: 0,
      speed: 24,
      boostTimer: 0,
      magnetTimer: 0,
      updraftForce: 0,
      inTunnel: false,
      isRolling: false,
      photoMode: false,
      nearMissMessage: null,
      checkpointPos: null,
      planePosition: new THREE.Vector3(0, 24, 0),
      planeQuaternion: new THREE.Quaternion(),
    })
  },

  resetLevel: (useCheckpoint = false) => {
    soundEngine.unlock()
    const currentLevel = get().currentLevel
    soundEngine.setBiomeMusic(currentLevel, true)
    const cp = useCheckpoint ? get().checkpointPos : null
    const startPos = cp ? cp.clone().add(new THREE.Vector3(0, 2, 0)) : new THREE.Vector3(0, 24, 0)
    set({
      status: 'playing',
      score: useCheckpoint ? Math.floor(get().score * 0.5) : 0,
      combo: 1,
      comboTimer: 0,
      speed: 24,
      boostTimer: 0,
      magnetTimer: 0,
      updraftForce: 0,
      inTunnel: false,
      isRolling: false,
      photoMode: false,
      nearMissMessage: null,
      checkpointPos: useCheckpoint ? cp : null,
      planePosition: startPos,
      planeQuaternion: new THREE.Quaternion(),
    })
  },

  setStatus: (status) => {
    const { score, currentLevel, highScores, stars, foundCranes, selectedSkin } = get()
    const levelConfig = LEVELS[currentLevel] || LEVELS[0]

    if (status === 'crashed') {
      soundEngine.playCrash()
      soundEngine.updateWind(0, false)
      soundEngine.setBiomeMusic(currentLevel, false)
      if (levelConfig.isEndless && score > 0) {
        const best = Math.max(score, highScores[currentLevel] || 0)
        const [s1, s2, s3] = levelConfig.starThresholds
        const earnedStars = score >= s3 ? 3 : score >= s2 ? 2 : score >= s1 ? 1 : 0
        const bestStars = Math.max(earnedStars, stars[currentLevel] || 0)
        const nextHigh = { ...highScores, [currentLevel]: best }
        const nextStars = { ...stars, [currentLevel]: bestStars }
        saveProgress({ highScores: nextHigh, stars: nextStars, foundCranes, selectedSkin })
        set({ highScores: nextHigh, stars: nextStars })
      }
    } else if (status === 'won') {
      soundEngine.playWin()
      soundEngine.updateWind(0, false)
      soundEngine.setBiomeMusic(currentLevel, false)
      const best = Math.max(score, highScores[currentLevel] || 0)
      const [s1, s2, s3] = levelConfig.starThresholds
      const earnedStars = score >= s3 ? 3 : score >= s2 ? 2 : score >= s1 ? 1 : 1
      const bestStars = Math.max(earnedStars, stars[currentLevel] || 0)
      const nextHigh = { ...highScores, [currentLevel]: best }
      const nextStars = { ...stars, [currentLevel]: bestStars }
      saveProgress({ highScores: nextHigh, stars: nextStars, foundCranes, selectedSkin })
      set({ highScores: nextHigh, stars: nextStars })
    } else if (status === 'menu') {
      soundEngine.updateWind(0, false)
      soundEngine.setBiomeMusic(currentLevel, false)
    }
    set({ status, photoMode: false })
  },

  addScore: (basePoints) => {
    const { combo, isRolling } = get()
    const nextCombo = Math.min(combo + 1, 5)
    const rollBonus = isRolling ? 2 : 1
    const earned = basePoints * combo * rollBonus
    soundEngine.playCollect(nextCombo)
    set((state) => ({
      score: state.score + earned,
      combo: nextCombo,
      comboTimer: 4.2,
    }))
  },

  discoverCrane: (levelId) => {
    const { foundCranes, highScores, stars, selectedSkin } = get()
    soundEngine.playSecretCrane()
    const nextCranes = foundCranes.includes(levelId) ? foundCranes : [...foundCranes, levelId]
    saveProgress({ highScores, stars, foundCranes: nextCranes, selectedSkin })
    const totalCranes = LEVELS.filter((l) => l.secretCrane).length
    set((state) => ({
      foundCranes: nextCranes,
      score: state.score + 1000,
      nearMissMessage: `🦢 ¡GRULLA SECRETA ENCONTRADA! (${nextCranes.length}/${totalCranes})`,
    }))
    setTimeout(() => set({ nearMissMessage: null }), 2200)
  },

  triggerNearMiss: () => {
    if (get().nearMissMessage) return
    soundEngine.playNearMiss()
    set((state) => ({
      score: state.score + 150 * state.combo,
      combo: Math.min(state.combo + 1, 5),
      comboTimer: 4.2,
      nearMissMessage: `¡ROCE PELIGROSO! +${150 * state.combo}`,
    }))
    setTimeout(() => set({ nearMissMessage: null }), 1400)
  },

  triggerBoost: () => {
    soundEngine.playBoost()
    set((state) => ({
      boostTimer: 2.5,
      combo: Math.min(state.combo + 1, 5),
      comboTimer: 4.5,
    }))
  },

  triggerMagnet: () => {
    soundEngine.playMagnet()
    set({ magnetTimer: 8.0 })
  },

  setInTunnel: (active) => {
    if (active && !get().inTunnel) soundEngine.playBoost()
    set({ inTunnel: active })
  },

  reachCheckpoint: (pos) => {
    if (get().checkpointPos?.distanceTo(pos) === 0) return
    soundEngine.playMagnet()
    set({
      checkpointPos: pos.clone(),
      nearMissMessage: '¡CHECKPOINT GUARDADO!',
    })
    setTimeout(() => set({ nearMissMessage: null }), 1600)
  },

  triggerRoll: () => {
    if (!get().isRolling) soundEngine.playBarrelRoll()
  },

  applyUpdraft: () => set({ updraftForce: 26 }),

  updateTelemetry: (pos, quat, speed, isRolling, delta) => {
    const { boostTimer, magnetTimer, comboTimer, status, currentLevel } = get()
    const isEndless = LEVELS[currentLevel]?.isEndless
    const distanceBonus = isEndless && status === 'playing' ? Math.round(speed * delta * 2) : 0
    soundEngine.updateWind(speed, status === 'playing')
    const nextComboTimer = Math.max(0, comboTimer - delta)
    set((state) => ({
      planePosition: pos.clone(),
      planeQuaternion: quat.clone(),
      speed,
      isRolling,
      score: state.score + distanceBonus,
      boostTimer: Math.max(0, boostTimer - delta),
      magnetTimer: Math.max(0, magnetTimer - delta),
      comboTimer: nextComboTimer,
      combo: nextComboTimer === 0 ? 1 : state.combo,
      updraftForce: 0,
      inTunnel: false,
    }))
  },
}))