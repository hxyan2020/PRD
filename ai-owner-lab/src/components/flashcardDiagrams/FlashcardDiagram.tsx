import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import type { FlashcardDiagramKind } from '../../lib/flashcardDiagramMarkers'
import { useLanguage } from '../../i18n/LanguageContext'

type Props = {
  kind: FlashcardDiagramKind
}

function stopFlip(e: MouseEvent) {
  e.stopPropagation()
}

function Shell({
  title,
  hint,
  children,
}: {
  title: string
  hint: string
  children: ReactNode
}) {
  return (
    <div className="fc-diagram" onClick={stopFlip} onKeyDown={(e) => e.stopPropagation()}>
      <div className="fc-diagram-head">
        <strong>{title}</strong>
        <span>{hint}</span>
      </div>
      {children}
    </div>
  )
}

function BuildOnceDiagram() {
  const { lang } = useLanguage()
  const [active, setActive] = useState<'source' | 'build' | 'dev' | 'uat' | 'prod'>('build')
  const zh = lang === 'zh'
  const details: Record<typeof active, string> = {
    source: zh ? '源代码进入一次构建流水线。' : 'Source enters a single build pipeline.',
    build: zh
      ? '只构建一次镜像；同一 SHA256 Digest 用于所有环境。'
      : 'Build the image once; the same SHA256 digest is promoted everywhere.',
    dev: zh ? 'DEV 使用同一镜像，但配置/API/数据库不同。' : 'DEV uses the same image with different config.',
    uat: zh ? 'UAT 验证的就是将要上生产的同一产物。' : 'UAT validates the same artifact that can go to prod.',
    prod: zh ? 'PROD 部署同一 Digest，避免“测过的不是上线的”。' : 'PROD runs the same digest — no rebuild drift.',
  }
  return (
    <Shell
      title={zh ? 'Build Once, Deploy Many' : 'Build Once, Deploy Many'}
      hint={zh ? '点按节点查看说明' : 'Tap a node for detail'}
    >
      <div className="fc-build-once">
        <button
          type="button"
          className={`fc-box${active === 'source' ? ' on' : ''}`}
          onClick={() => setActive('source')}
        >
          Source Code
        </button>
        <span className="fc-v-line" aria-hidden="true" />
        <button
          type="button"
          className={`fc-box is-accent${active === 'build' ? ' on' : ''}`}
          onClick={() => setActive('build')}
        >
          <span>Build Image Once</span>
          <em>Same SHA256 Digest</em>
        </button>
        <span className="fc-v-line" aria-hidden="true" />
        <div className="fc-branch">
          <span className="fc-branch-line" aria-hidden="true" />
          {(['dev', 'uat', 'prod'] as const).map((env) => (
            <button
              key={env}
              type="button"
              className={`fc-box is-env${active === env ? ' on' : ''}`}
              onClick={() => setActive(env)}
            >
              {env.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <p className="fc-diagram-detail">{details[active]}</p>
    </Shell>
  )
}

const ROLLING_STAGES = [
  { key: 'init', labelZh: '初始状态', labelEn: 'Initial', v2: 0 },
  { key: 'p1', labelZh: '第一阶段', labelEn: 'Phase 1', v2: 1 },
  { key: 'p2', labelZh: '第二阶段', labelEn: 'Phase 2', v2: 3 },
  { key: 'done', labelZh: '部署完成', labelEn: 'Complete', v2: 5 },
]

function RollingDiagram() {
  const { lang } = useLanguage()
  const zh = lang === 'zh'
  const [stage, setStage] = useState(0)
  const [playing, setPlaying] = useState(false)
  const instances = 5
  const current = ROLLING_STAGES[stage]!

  useEffect(() => {
    if (!playing) return
    if (stage >= ROLLING_STAGES.length - 1) {
      setPlaying(false)
      return
    }
    const t = window.setTimeout(() => setStage((s) => s + 1), 900)
    return () => window.clearTimeout(t)
  }, [playing, stage])

  return (
    <Shell
      title={zh ? 'Rolling Deployment' : 'Rolling Deployment'}
      hint={zh ? '逐步把 V1 替换为 V2' : 'Gradually replace V1 with V2'}
    >
      <div className="fc-rolling-controls">
        <button
          type="button"
          className="btn ghost fc-diagram-btn"
          aria-label={zh ? '上一阶段' : 'Previous stage'}
          onClick={() => {
            setPlaying(false)
            setStage((s) => Math.max(0, s - 1))
          }}
        >
          {zh ? '上一阶段' : 'Back stage'}
        </button>
        <button
          type="button"
          className="btn fc-diagram-btn"
          onClick={() => {
            if (stage >= ROLLING_STAGES.length - 1) setStage(0)
            setPlaying(true)
          }}
        >
          {playing ? (zh ? '播放中…' : 'Playing…') : zh ? '播放' : 'Play'}
        </button>
        <button
          type="button"
          className="btn ghost fc-diagram-btn"
          aria-label={zh ? '下一阶段' : 'Next stage'}
          onClick={() => {
            setPlaying(false)
            setStage((s) => Math.min(ROLLING_STAGES.length - 1, s + 1))
          }}
        >
          {zh ? '下一阶段' : 'Fwd stage'}
        </button>
      </div>
      <p className="fc-stage-label">
        {zh ? current.labelZh : current.labelEn}
      </p>
      <div className="fc-rolling-grid" aria-live="polite">
        {Array.from({ length: instances }, (_, i) => {
          const isV2 = i < current.v2
          return (
            <span key={i} className={`fc-instance ${isV2 ? 'is-v2' : 'is-v1'}`}>
              {isV2 ? 'V2' : 'V1'}
            </span>
          )
        })}
      </div>
      <div className="fc-legend">
        <span className="fc-instance is-v1">V1</span>
        <span>{zh ? '旧版本' : 'Old'}</span>
        <span className="fc-instance is-v2">V2</span>
        <span>{zh ? '新版本' : 'New'}</span>
      </div>
    </Shell>
  )
}

function BlueGreenDiagram() {
  const { lang } = useLanguage()
  const zh = lang === 'zh'
  const [live, setLive] = useState<'blue' | 'green'>('blue')
  return (
    <Shell
      title="Blue-Green"
      hint={zh ? '点按切换流量指向' : 'Tap to switch live traffic'}
    >
      <div className="fc-blue-green">
        <button
          type="button"
          className={`fc-env-stack is-blue${live === 'blue' ? ' is-live' : ''}`}
          onClick={() => setLive('blue')}
        >
          <strong>Blue</strong>
          <span>V1</span>
          <em>{live === 'blue' ? (zh ? '接收流量' : 'Live') : (zh ? '待命' : 'Idle')}</em>
        </button>
        <div className="fc-traffic">
          <span className={`fc-traffic-arrow ${live === 'green' ? 'to-green' : 'to-blue'}`}>
            {zh ? '流量' : 'Traffic'}
          </span>
          <button
            type="button"
            className="btn fc-diagram-btn"
            onClick={() => setLive((v) => (v === 'blue' ? 'green' : 'blue'))}
          >
            {zh ? '切换' : 'Switch'}
          </button>
        </div>
        <button
          type="button"
          className={`fc-env-stack is-green${live === 'green' ? ' is-live' : ''}`}
          onClick={() => setLive('green')}
        >
          <strong>Green</strong>
          <span>V2</span>
          <em>{live === 'green' ? (zh ? '接收流量' : 'Live') : (zh ? '待命' : 'Idle')}</em>
        </button>
      </div>
      <p className="fc-diagram-detail">
        {zh
          ? '验证 Green 后切换流量；出问题可在条件允许时切回 Blue。'
          : 'After Green is validated, flip traffic; roll back to Blue when safe.'}
      </p>
    </Shell>
  )
}

function CanaryDiagram() {
  const { lang } = useLanguage()
  const zh = lang === 'zh'
  const [pct, setPct] = useState(5)
  const total = 10000
  const v2 = Math.round((total * pct) / 100)
  const v1 = total - v2
  return (
    <Shell
      title={zh ? 'Canary 流量' : 'Canary traffic'}
      hint={zh ? '拖动滑块扩大新版本流量' : 'Drag to increase V2 traffic'}
    >
      <label className="fc-canary-slider">
        <span>
          V2 {pct}% · {v2.toLocaleString()} / min
        </span>
        <input
          type="range"
          min={5}
          max={100}
          step={5}
          value={pct}
          onChange={(e) => setPct(Number(e.target.value))}
          onClick={stopFlip}
        />
      </label>
      <div className="fc-canary-bar" aria-hidden="true">
        <span className="is-v2" style={{ width: `${pct}%` }} />
        <span className="is-v1" style={{ width: `${100 - pct}%` }} />
      </div>
      <div className="fc-legend">
        <span className="fc-instance is-v2">V2</span>
        <span>
          {pct}% · {v2.toLocaleString()}
        </span>
        <span className="fc-instance is-v1">V1</span>
        <span>
          {100 - pct}% · {v1.toLocaleString()}
        </span>
      </div>
      <p className="fc-diagram-detail">
        {zh
          ? '每阶段检查 Error Rate、P99、业务结果与资源后再扩大流量。'
          : 'At each step check errors, P99, business results, and capacity before widening.'}
      </p>
    </Shell>
  )
}

function MultiStageDiagram() {
  const { lang } = useLanguage()
  const zh = lang === 'zh'
  const [side, setSide] = useState<'build' | 'runtime'>('build')
  return (
    <Shell
      title="Multi-stage Build"
      hint={zh ? '点按对比 Build / Runtime 镜像' : 'Tap to compare Build vs Runtime'}
    >
      <div className="fc-multi-stage">
        <button
          type="button"
          className={`fc-stage-col${side === 'build' ? ' on' : ''}`}
          onClick={() => setSide('build')}
        >
          <strong>Build Image</strong>
          <ul>
            <li>{zh ? '编译器' : 'Compiler'}</li>
            <li>{zh ? '开发工具' : 'Dev tools'}</li>
            <li>{zh ? '测试依赖' : 'Test deps'}</li>
            <li>{zh ? '应用构建产物' : 'Build output'}</li>
          </ul>
        </button>
        <span className="fc-stage-arrow" aria-hidden="true">
          →
        </span>
        <button
          type="button"
          className={`fc-stage-col is-runtime${side === 'runtime' ? ' on' : ''}`}
          onClick={() => setSide('runtime')}
        >
          <strong>Runtime Image</strong>
          <ul>
            <li>{zh ? '应用构建产物' : 'Build output'}</li>
            <li>{zh ? '必要运行依赖' : 'Runtime deps only'}</li>
            <li>{zh ? '无编译器/测试工具' : 'No compilers / test tools'}</li>
          </ul>
        </button>
      </div>
      <p className="fc-diagram-detail">
        {side === 'build'
          ? zh
            ? '构建阶段可以更大、更重，只用于产出产物。'
            : 'The build stage can be heavy — it only produces artifacts.'
          : zh
            ? '运行镜像更小、攻击面更小，只保留生产所需。'
            : 'Runtime stays slim: only what production needs to run.'}
      </p>
    </Shell>
  )
}

export function FlashcardDiagram({ kind }: Props) {
  switch (kind) {
    case 'build-once':
      return <BuildOnceDiagram />
    case 'rolling':
      return <RollingDiagram />
    case 'blue-green':
      return <BlueGreenDiagram />
    case 'canary':
      return <CanaryDiagram />
    case 'multi-stage':
      return <MultiStageDiagram />
    default:
      return null
  }
}
