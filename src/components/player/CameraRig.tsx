import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '../../store/useGameStore'

export function CameraRig() {
  const { planePosition, planeQuaternion, speed, boostTimer, inTunnel, firstPerson, photoMode, status } = useGameStore()

  useFrame((state, delta) => {
    if (photoMode && status === 'playing') {
      const t = state.clock.elapsedTime * 0.6
      const orbitOffset = new THREE.Vector3(Math.cos(t) * 6.5, 2.2, Math.sin(t) * 6.5)
      state.camera.position.lerp(planePosition.clone().add(orbitOffset), delta * 6)
      state.camera.lookAt(planePosition)
      return
    }

    if (status === 'playing' && firstPerson) {
      const noseOffset = new THREE.Vector3(0, 0.25, -1.9).applyQuaternion(planeQuaternion)
      state.camera.position.copy(planePosition).add(noseOffset)
      const forward = new THREE.Vector3(0, 0, -10).applyQuaternion(planeQuaternion)
      state.camera.lookAt(planePosition.clone().add(forward))
      return
    }

    const euler = new THREE.Euler().setFromQuaternion(planeQuaternion, 'YXZ')
    const stabilizedQuat = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(euler.x * 0.7, euler.y, euler.z * 0.15, 'YXZ')
    )

    const offset =
      status === 'menu'
        ? new THREE.Vector3(4.5, 2.5, 6.5)
        : new THREE.Vector3(0, 2.3, 7.2).applyQuaternion(stabilizedQuat)

    const targetPos = planePosition.clone().add(offset)

    if (status === 'playing' && (boostTimer > 0 || inTunnel)) {
      targetPos.x += (Math.random() - 0.5) * 0.28
      targetPos.y += (Math.random() - 0.5) * 0.28
    }

    state.camera.position.lerp(targetPos, delta * 9)

    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(stabilizedQuat)
    const lookTarget =
      status === 'menu' ? planePosition : planePosition.clone().add(forward.multiplyScalar(7))

    state.camera.lookAt(lookTarget)

    if (state.camera instanceof THREE.PerspectiveCamera) {
      const targetFov = THREE.MathUtils.mapLinear(speed, 15, 85, 58, 94)
      state.camera.fov = THREE.MathUtils.lerp(state.camera.fov, targetFov, delta * 4)
      state.camera.updateProjectionMatrix()
    }
  })

  return null
}