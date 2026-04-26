import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { XR, createXRStore } from '@react-three/xr'
import { washSteps, scenarios } from '../data/trainingContent.js'
import CanvasLabel from './CanvasLabel.jsx'
import ThreeButton from './ThreeButton.jsx'
import { HandDemonstration, HospitalTrainingArea, SceneTeachingPanel } from './SceneModels.jsx'

export const xrStore = createXRStore({
  frameRate: 'high',
  foveation: 0.7,
  frameBufferScaling: 0.85,
  originReferenceSpace: 'local-floor',
})

function LoadingScene() {
  return (
    <CanvasLabel
      title="模型加载中"
      body="正在准备医院洗手训练区..."
      width={1.35}
      height={0.55}
      position={[0, 1.35, -1.2]}
    />
  )
}

function ProgressBar({ value, position = [0, 0, 0], width = 1.4 }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[width, 0.035, 0.018]} />
        <meshBasicMaterial color="#cbd5e1" />
      </mesh>
      <mesh position={[(-width + width * value) / 2, 0, 0.014]}>
        <boxGeometry args={[Math.max(0.04, width * value), 0.05, 0.02]} />
        <meshBasicMaterial color="#0ea5e9" />
      </mesh>
    </group>
  )
}

function VRStepPanel({ stepIndex, onNext, onBack }) {
  const step = washSteps[stepIndex]
  const isLast = stepIndex === washSteps.length - 1

  return (
    <group position={[0.78, 1.35, -0.88]} rotation={[0, -0.42, 0]}>
      <CanvasLabel
        title={step.name}
        body={[step.instruction, `常见错误：${step.commonError}`]}
        width={1.4}
        height={0.78}
        position={[0, 0.14, 0]}
      />
      <ProgressBar value={(stepIndex + 1) / washSteps.length} position={[0, -0.36, 0.035]} />
      <ThreeButton
        label={isLast ? '进入情景判断' : '下一步'}
        width={0.86}
        position={[0.26, -0.58, 0.08]}
        onClick={onNext}
      />
      <ThreeButton
        label="返回首页"
        width={0.68}
        color="#64748b"
        position={[-0.48, -0.58, 0.08]}
        onClick={onBack}
      />
    </group>
  )
}

function VRQuizPanel({ quizIndex, answerRecord, onAnswer, onNextQuiz }) {
  const scenario = scenarios[quizIndex]
  const hasAnswer = Boolean(answerRecord)

  return (
    <group position={[0.78, 1.35, -0.88]} rotation={[0, -0.42, 0]}>
      <CanvasLabel
        title={`情景判断 ${quizIndex + 1}/${scenarios.length}：${scenario.title}`}
        body={[
          scenario.scene,
          hasAnswer
            ? `${answerRecord.correct ? '回答正确' : '回答错误'}。解析：${scenario.rationale}`
            : '请选择是否需要手卫生。',
        ]}
        width={1.55}
        height={0.88}
        position={[0, 0.1, 0]}
        accent={hasAnswer ? (answerRecord.correct ? '#16a34a' : '#f97316') : '#0ea5e9'}
      />
      <ProgressBar value={(quizIndex + (hasAnswer ? 1 : 0)) / scenarios.length} position={[0, -0.4, 0.035]} />
      <ThreeButton
        label="需要"
        width={0.54}
        color="#16a34a"
        disabled={hasAnswer}
        position={[-0.35, -0.62, 0.08]}
        onClick={() => onAnswer(true)}
      />
      <ThreeButton
        label="不需要"
        width={0.58}
        color="#f97316"
        disabled={hasAnswer}
        position={[0.28, -0.62, 0.08]}
        onClick={() => onAnswer(false)}
      />
      {hasAnswer ? (
        <ThreeButton
          label={quizIndex === scenarios.length - 1 ? '查看结果' : '下一题'}
          width={0.62}
          position={[0.88, -0.62, 0.08]}
          onClick={onNextQuiz}
        />
      ) : null}
    </group>
  )
}

function VRResultPanel({ report, onRestart, onHome }) {
  const weakText = report.weakAreas.length > 0 ? report.weakAreas.join('；') : '暂无明显薄弱环节'

  return (
    <group position={[0.78, 1.35, -0.88]} rotation={[0, -0.42, 0]}>
      <CanvasLabel
        title={`训练结果：${report.correct}/${report.total} 题正确`}
        body={[
          `总分：${report.score}；正确率：${report.accuracy}%`,
          `已掌握：${report.mastered.join('；')}`,
          `薄弱环节：${weakText}`,
          `改进建议：${report.advice}`,
        ]}
        width={1.62}
        height={0.98}
        position={[0, 0.06, 0]}
        accent={report.accuracy >= 80 ? '#16a34a' : '#f97316'}
      />
      <ThreeButton label="重新训练" width={0.72} position={[-0.36, -0.64, 0.08]} onClick={onRestart} />
      <ThreeButton label="返回首页" width={0.72} color="#64748b" position={[0.44, -0.64, 0.08]} onClick={onHome} />
    </group>
  )
}

function VRTrainingOverlay(props) {
  if (props.phase === 'quiz') {
    return <VRQuizPanel {...props} />
  }

  if (props.phase === 'result') {
    return <VRResultPanel {...props} />
  }

  return <VRStepPanel {...props} />
}

export default function TrainingCanvas({
  mode = 'desktop',
  stepIndex,
  phase,
  quizIndex,
  answerRecord,
  report,
  onNextStep,
  onBackHome,
  onAnswer,
  onNextQuiz,
  onRestart,
}) {
  const currentStep = washSteps[stepIndex]

  return (
    <Canvas
      camera={{ position: [0, 1.5, 3.2], fov: 52 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#eaf6fb']} />
      <hemisphereLight intensity={1.15} color="#ffffff" groundColor="#dbeafe" />
      <directionalLight position={[2.5, 4, 2]} intensity={1.65} />
      <XR store={xrStore}>
        <Suspense fallback={<LoadingScene />}>
          <HospitalTrainingArea />
          <HandDemonstration stepIndex={stepIndex} />
          {mode === 'vr' ? (
            <VRTrainingOverlay
              phase={phase}
              stepIndex={stepIndex}
              quizIndex={quizIndex}
              answerRecord={answerRecord}
              report={report}
              onNext={onNextStep}
              onBack={onBackHome}
              onAnswer={onAnswer}
              onNextQuiz={onNextQuiz}
              onRestart={onRestart}
              onHome={onBackHome}
            />
          ) : (
            <SceneTeachingPanel step={currentStep} />
          )}
        </Suspense>
      </XR>
      <OrbitControls
        enabled={mode !== 'vr'}
        target={[0, 1.0, -1.1]}
        enablePan={false}
        minDistance={1.4}
        maxDistance={4.6}
        maxPolarAngle={Math.PI * 0.48}
      />
    </Canvas>
  )
}
