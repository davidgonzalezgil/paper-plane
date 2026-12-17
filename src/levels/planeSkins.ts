export interface PlaneSkin {
  id: string
  name: string
  requiredStars: number
  requiredCranes?: number
  bodyColor: string
  wingColor: string
  trailColor: string
  metalness: number
  roughness: number
}

export const PLANE_SKINS: PlaneSkin[] = [
  {
    id: 'coral',
    name: 'Origami Coral',
    requiredStars: 0,
    bodyColor: '#f8fafc',
    wingColor: '#f43f5e',
    trailColor: '#ffffff',
    metalness: 0.05,
    roughness: 0.5,
  },
  {
    id: 'stealth',
    name: 'Furtivo Nocturno',
    requiredStars: 3,
    bodyColor: '#1e293b',
    wingColor: '#38bdf8',
    trailColor: '#38bdf8',
    metalness: 0.3,
    roughness: 0.3,
  },
  {
    id: 'gold',
    name: 'Faraón Dorado',
    requiredStars: 7,
    bodyColor: '#fef08a',
    wingColor: '#d97706',
    trailColor: '#facc15',
    metalness: 0.65,
    roughness: 0.25,
  },
  {
    id: 'neon',
    name: 'Pulso Neón',
    requiredStars: 12,
    bodyColor: '#312e81',
    wingColor: '#e879f9',
    trailColor: '#e879f9',
    metalness: 0.2,
    roughness: 0.2,
  },
  {
    id: 'celestial',
    name: 'Grulla Celestial',
    requiredStars: 0,
    requiredCranes: 6,
    bodyColor: '#ffffff',
    wingColor: '#2dd4bf',
    trailColor: '#fde047',
    metalness: 0.85,
    roughness: 0.15,
  },
]