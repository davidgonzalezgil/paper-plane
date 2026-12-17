import { Canvas } from '@react-three/fiber'
import { PaperPlane } from './components/player/PaperPlane'
import { CameraRig } from './components/player/CameraRig'
import { LevelBuilder } from './components/world/LevelBuilder'
import { MainMenu } from './components/ui/MainMenu'
import { HUD } from './components/ui/HUD'
import { GameOverModal } from './components/ui/GameOverModal'

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <MainMenu />
      <HUD />
      <GameOverModal />

      <Canvas shadows camera={{ fov: 60, near: 0.1, far: 2600 }}>
        <ambientLight intensity={0.75} />
        <directionalLight
          position={[80, 160, 60]}
          intensity={1.6}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-350}
          shadow-camera-right={350}
          shadow-camera-top={350}
          shadow-camera-bottom={-350}
          shadow-camera-far={2200}
        />

        <LevelBuilder />
        <PaperPlane />
        <CameraRig />
      </Canvas>
    </div>
  )
}