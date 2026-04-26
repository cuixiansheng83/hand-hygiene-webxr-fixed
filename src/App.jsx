import { useEffect, useMemo, useState } from 'react'
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Home,
  MonitorPlay,
  RotateCcw,
  ShieldCheck,
  View,
} from 'lucide-react'
import TrainingCanvas, { xrStore } from './components/TrainingCanvas.jsx'
import XRSupportNotice, { useXRSupport } from './components/XRSupportNotice.jsx'
import {
  calculateReport,
  createAnswerRecord,
  learningModules,
  scenarios,
  washSteps,
} from './data/trainingContent.js'
import { createPrompt, dispatchTrainingPrompt } from './utils/promptEngine.js'

const views = [
  { id: 'home', label: '首页', icon: Home },
  { id: 'learn', label: '学习模块', icon: BookOpen },
  { id: 'train3d', label: '3D 训练', icon: MonitorPlay },
  { id: 'vr', label: 'VR 训练', icon: View },
  { id: 'quiz', label: '情景测评', icon: ClipboardCheck },
  { id: 'report', label: '训练报告', icon: BarChart3 },
]

function IconButton({ icon: Icon, children, active = false, ...props }) {
  return (
    <button className={active ? 'button active' : 'button'} type="button" {...props}>
      <Icon size={18} strokeWidth={2.2} />
      <span>{children}</span>
    </button>
  )
}

function Header({ view, setView }) {
  return (
    <header className="app-header">
      <div className="brand">
        <ShieldCheck size={30} />
        <div>
          <strong>手卫生守护安全</strong>
          <span>WebXR 感染防控训练系统</span>
        </div>
      </div>
      <nav className="nav">
        {views.map((item) => (
          <IconButton
            key={item.id}
            icon={item.icon}
            active={view === item.id}
            onClick={() => setView(item.id)}
          >
            {item.label}
          </IconButton>
        ))}
      </nav>
    </header>
  )
}

function HomeView({ setView }) {
  return (
    <main className="page home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow">医院感染防控教学 · 护理实习生培训 · CSSD 智慧课堂</p>
          <h1>手卫生守护安全</h1>
          <p className="subtitle">感染防控从手开始</p>
          <div className="hero-actions">
            <IconButton icon={BookOpen} onClick={() => setView('learn')}>
              开始学习
            </IconButton>
            <IconButton icon={MonitorPlay} onClick={() => setView('train3d')}>
              进入 3D 训练
            </IconButton>
            <IconButton icon={View} onClick={() => setView('vr')}>
              进入 VR 训练
            </IconButton>
            <IconButton icon={ClipboardCheck} onClick={() => setView('quiz')}>
              情景测评
            </IconButton>
            <IconButton icon={BarChart3} onClick={() => setView('report')}>
              查看报告
            </IconButton>
          </div>
        </div>
        <div className="hero-status" aria-label="训练内容概览">
          <div>
            <strong>6</strong>
            <span>六步洗手法</span>
          </div>
          <div>
            <strong>8</strong>
            <span>情景判断题</span>
          </div>
          <div>
            <strong>XR</strong>
            <span>Quest 3 浏览器</span>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="feature-grid">
          <article>
            <h2>真实医院洗手训练区</h2>
            <p>包含洗手池、感应水龙头、皂液器、速干手消毒剂、擦手纸盒和规范海报。</p>
          </article>
          <article>
            <h2>非 VR 与 VR 双模式</h2>
            <p>电脑端可投屏教学和鼠标查看模型，Meta Quest 3 可进入沉浸式训练。</p>
          </article>
          <article>
            <h2>静态部署友好</h2>
            <p>核心内容全部前端化，适配 GitHub Pages 与 Vercel，不需要后端服务。</p>
          </article>
        </div>
      </section>
    </main>
  )
}

function LearnView() {
  return (
    <main className="page">
      <div className="section-title">
        <p className="eyebrow">学习模块</p>
        <h1>规范动作与关键时刻</h1>
      </div>
      <section className="learning-list">
        {learningModules.map((module) => (
          <article className="module-card" key={module.id}>
            <h2>{module.title}</h2>
            <ul>
              {module.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </main>
  )
}

function StepControls({ stepIndex, setStepIndex }) {
  return (
    <div className="step-controls">
      {washSteps.map((step, index) => (
        <button
          key={step.id}
          className={index === stepIndex ? 'step-chip active' : 'step-chip'}
          type="button"
          onClick={() => setStepIndex(index)}
        >
          <span>{index + 1}</span>
          {step.shortName}
        </button>
      ))}
    </div>
  )
}

function Training3DView({ stepIndex, setStepIndex, nextStep }) {
  const step = washSteps[stepIndex]

  return (
    <main className="page training-page">
      <div className="section-title compact">
        <p className="eyebrow">3D 训练模块</p>
        <h1>六步洗手法动作演示</h1>
      </div>
      <section className="training-layout">
        <div className="canvas-panel">
          <TrainingCanvas mode="desktop" stepIndex={stepIndex} phase="steps" />
        </div>
        <aside className="training-sidebar">
          <StepControls stepIndex={stepIndex} setStepIndex={setStepIndex} />
          <div className="instruction-block">
            <p className="step-count">第 {stepIndex + 1} / {washSteps.length} 步</p>
            <h2>{step.name}</h2>
            <p>{step.instruction}</p>
            <dl>
              <dt>常见错误</dt>
              <dd>{step.commonError}</dd>
              <dt>掌握标准</dt>
              <dd>{step.mastered}</dd>
            </dl>
          </div>
          <div className="sidebar-actions">
            <IconButton icon={RotateCcw} onClick={() => setStepIndex(0)}>
              重置
            </IconButton>
            <IconButton icon={MonitorPlay} onClick={nextStep}>
              下一步
            </IconButton>
          </div>
        </aside>
      </section>
    </main>
  )
}

function VRView({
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
  const support = useXRSupport()
  const [error, setError] = useState('')

  async function enterVR() {
    setError('')
    try {
      await xrStore.enterVR()
    } catch (err) {
      setError(err?.message || '进入 VR 训练失败，请确认浏览器权限和 WebXR 支持状态。')
    }
  }

  return (
    <main className="page vr-page">
      <div className="section-title compact">
        <p className="eyebrow">Meta Quest 3 训练入口</p>
        <h1>VR 手卫生训练模式</h1>
      </div>
      <section className="vr-shell">
        <div className="vr-toolbar">
          <XRSupportNotice support={support} />
          <button className="button primary" type="button" disabled={!support.supported} onClick={enterVR}>
            <View size={18} />
            <span>进入 VR 训练</span>
          </button>
          {error ? <p className="support support-warn">{error}</p> : null}
        </div>
        <div className="canvas-panel vr-canvas">
          <TrainingCanvas
            mode="vr"
            stepIndex={stepIndex}
            phase={phase}
            quizIndex={quizIndex}
            answerRecord={answerRecord}
            report={report}
            onNextStep={onNextStep}
            onBackHome={onBackHome}
            onAnswer={onAnswer}
            onNextQuiz={onNextQuiz}
            onRestart={onRestart}
          />
        </div>
      </section>
    </main>
  )
}

function QuizView({ quizIndex, answerRecord, answers, report, onAnswer, onNextQuiz, onRestart }) {
  const scenario = scenarios[quizIndex]

  return (
    <main className="page quiz-page">
      <div className="section-title compact">
        <p className="eyebrow">情景测评</p>
        <h1>手卫生指征判断</h1>
      </div>
      <section className="quiz-layout">
        <article className="quiz-card">
          <p className="step-count">
            第 {quizIndex + 1} / {scenarios.length} 题
          </p>
          <h2>{scenario.title}</h2>
          <p className="scenario">{scenario.scene}</p>
          <div className="answer-row">
            <button className="choice need" type="button" disabled={Boolean(answerRecord)} onClick={() => onAnswer(true)}>
              需要
            </button>
            <button className="choice no-need" type="button" disabled={Boolean(answerRecord)} onClick={() => onAnswer(false)}>
              不需要
            </button>
          </div>
          {answerRecord ? (
            <div className={answerRecord.correct ? 'feedback correct' : 'feedback wrong'}>
              <strong>{answerRecord.correct ? '回答正确' : '回答错误'}</strong>
              <p>{answerRecord.correct ? scenario.rationale : scenario.wrongFeedback}</p>
              <p>解析：{scenario.rationale}</p>
              <button className="button primary" type="button" onClick={onNextQuiz}>
                {quizIndex === scenarios.length - 1 ? '查看报告' : '下一题'}
              </button>
            </div>
          ) : null}
        </article>
        <aside className="score-panel">
          <h2>得分记录</h2>
          <p>
            已完成 {answers.length} 题，答对 {report.correct} 题
          </p>
          <div className="score-ring">{report.accuracy}%</div>
          <button className="button" type="button" onClick={onRestart}>
            <RotateCcw size={18} />
            <span>重新测评</span>
          </button>
        </aside>
      </section>
    </main>
  )
}

function ReportView({ report, answers, onRestart, setView }) {
  return (
    <main className="page report-page">
      <div className="section-title">
        <p className="eyebrow">结果反馈</p>
        <h1>训练报告</h1>
      </div>
      <section className="report-grid">
        <article className="metric">
          <span>总分</span>
          <strong>{report.score}</strong>
        </article>
        <article className="metric">
          <span>正确率</span>
          <strong>{report.accuracy}%</strong>
        </article>
        <article className="metric">
          <span>完成进度</span>
          <strong>{answers.length}/{scenarios.length}</strong>
        </article>
      </section>
      <section className="report-text">
        <article>
          <h2>已掌握内容</h2>
          <ul>
            {report.mastered.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article>
          <h2>薄弱环节</h2>
          {report.weakAreas.length > 0 ? (
            <ul>
              {report.weakAreas.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p>暂无明显薄弱环节。</p>
          )}
        </article>
        <article>
          <h2>改进建议</h2>
          <p>{report.advice}</p>
        </article>
      </section>
      <div className="report-actions">
        <IconButton icon={RotateCcw} onClick={onRestart}>
          重新训练
        </IconButton>
        <IconButton icon={Home} onClick={() => setView('home')}>
          返回首页
        </IconButton>
      </div>
    </main>
  )
}

export default function App() {
  const [view, setView] = useState('home')
  const [stepIndex, setStepIndex] = useState(0)
  const [phase, setPhase] = useState('steps')
  const [quizIndex, setQuizIndex] = useState(0)
  const [answers, setAnswers] = useState([])

  const currentScenario = scenarios[quizIndex]
  const answerRecord = answers.find((answer) => answer.questionId === currentScenario?.id)
  const report = useMemo(() => calculateReport(answers), [answers])

  useEffect(() => {
    const step = washSteps[stepIndex]
    dispatchTrainingPrompt(createPrompt('step', `${step.name}。${step.instruction}`, { stepId: step.id }))
  }, [stepIndex])

  function nextStep() {
    if (stepIndex < washSteps.length - 1) {
      setStepIndex((value) => value + 1)
      return
    }
    setPhase('quiz')
    setQuizIndex(0)
  }

  function recordAnswer(selected) {
    if (!currentScenario || answerRecord) return
    setAnswers((items) => [...items, createAnswerRecord(currentScenario, selected)])
  }

  function nextQuiz() {
    if (quizIndex < scenarios.length - 1) {
      setQuizIndex((value) => value + 1)
      return
    }
    setPhase('result')
    setView((current) => (current === 'quiz' ? 'report' : current))
  }

  function restartTraining() {
    setStepIndex(0)
    setPhase('steps')
    setQuizIndex(0)
    setAnswers([])
  }

  function backHome() {
    xrStore.getState?.().session?.end?.()
    setView('home')
  }

  return (
    <div className="app">
      <Header view={view} setView={setView} />
      {view === 'home' ? <HomeView setView={setView} /> : null}
      {view === 'learn' ? <LearnView /> : null}
      {view === 'train3d' ? (
        <Training3DView stepIndex={stepIndex} setStepIndex={setStepIndex} nextStep={nextStep} />
      ) : null}
      {view === 'vr' ? (
        <VRView
          stepIndex={stepIndex}
          phase={phase}
          quizIndex={quizIndex}
          answerRecord={answerRecord}
          report={report}
          onNextStep={nextStep}
          onBackHome={backHome}
          onAnswer={recordAnswer}
          onNextQuiz={nextQuiz}
          onRestart={restartTraining}
        />
      ) : null}
      {view === 'quiz' ? (
        <QuizView
          quizIndex={quizIndex}
          answerRecord={answerRecord}
          answers={answers}
          report={report}
          onAnswer={recordAnswer}
          onNextQuiz={nextQuiz}
          onRestart={restartTraining}
        />
      ) : null}
      {view === 'report' ? (
        <ReportView report={report} answers={answers} onRestart={restartTraining} setView={setView} />
      ) : null}
    </div>
  )
}
