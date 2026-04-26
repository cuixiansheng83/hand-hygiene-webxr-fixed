import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import { modelPath } from '../utils/modelPaths.js'
import CanvasLabel from './CanvasLabel.jsx'

const modelFiles = [
  'hand_hygiene_room.glb',
  'hospital_sink.glb',
  'soap_dispenser.glb',
  'sanitizer_bottle.glb',
  'paper_towel_box.glb',
  'hand_washing_hands.glb',
]

function Model({ file, ...props }) {
  const { scene } = useGLTF(modelPath(file))
  const clone = useMemo(() => scene.clone(true), [scene])
  return <primitive object={clone} {...props} />
}

export function HospitalTrainingArea() {
  return (
    <group>
      <Model file="hand_hygiene_room.glb" position={[0, 0, -1.25]} />
      <Model file="hospital_sink.glb" position={[0, 0.02, -1.45]} />
      <Model file="soap_dispenser.glb" position={[-0.8, 0.94, -1.58]} rotation={[0, 0.18, 0]} />
      <Model file="sanitizer_bottle.glb" position={[0.88, 0.78, -1.32]} rotation={[0, -0.2, 0]} />
      <Model file="paper_towel_box.glb" position={[0.82, 1.16, -1.63]} rotation={[0, -0.18, 0]} />
      <CanvasLabel
        title="手卫生规范海报"
        body={['五个手卫生时刻', '接触患者前 / 无菌操作前 / 体液暴露后', '接触患者后 / 接触患者周围环境后']}
        width={1.1}
        height={0.7}
        position={[-1.15, 1.55, -1.64]}
        rotation={[0, 0.12, 0]}
      />
      <CanvasLabel
        title="六步洗手法提示牌"
        body={['掌心、手背、指缝', '关节、拇指、指尖', '每个区域都要覆盖']}
        width={1.08}
        height={0.68}
        position={[1.15, 1.55, -1.64]}
        rotation={[0, -0.12, 0]}
        accent="#16a34a"
      />
    </group>
  )
}

export function HandDemonstration({ stepIndex }) {
  const group = useRef()
  const { scene } = useGLTF(modelPath('hand_washing_hands.glb'))
  const clone = useMemo(() => scene.clone(true), [scene])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const phase = stepIndex % 6
    if (!group.current) return

    group.current.rotation.x = -0.2 + Math.sin(t * 1.4) * 0.04
    group.current.rotation.y = Math.sin(t * (phase + 1) * 0.18) * 0.18
    group.current.rotation.z = Math.sin(t * 1.8 + phase) * 0.08
    group.current.position.x = Math.sin(t * 1.2 + phase) * 0.04
  })

  return (
    <group position={[0, 0.92, -0.95]}>
      <group ref={group} scale={0.72}>
        <primitive object={clone} />
      </group>
      <mesh position={[0, -0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.45, 0.006, 8, 64]} />
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.55} />
      </mesh>
      <mesh position={[0.32, -0.2, 0.03]}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshBasicMaterial color="#16a34a" />
      </mesh>
    </group>
  )
}

export function SceneTeachingPanel({ step }) {
  return (
    <CanvasLabel
      title={step.name}
      body={[step.instruction, `常见错误：${step.commonError}`]}
      width={1.65}
      height={0.86}
      position={[0, 1.62, -1.04]}
      rotation={[0, 0, 0]}
      accent="#0ea5e9"
    />
  )
}

modelFiles.forEach((file) => {
  useGLTF.preload(modelPath(file))
})
