import { useId, useState } from 'react'

const nodes = ['A', 'B', 'C'] as const
type NodeId = typeof nodes[number]
type BlockId = 'B1' | 'B2' | 'B3'

const blocks: readonly { id: BlockId; size: number; targets: readonly NodeId[] }[] = [
  { id: 'B1', size: 128, targets: ['A', 'B'] },
  { id: 'B2', size: 128, targets: ['B', 'C'] },
  { id: 'B3', size: 1, targets: ['A', 'C'] },
]

const blockColors: Record<BlockId, string> = {
  B1: 'border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-400/35 dark:bg-blue-950 dark:text-blue-200',
  B2: 'border-teal-200 bg-teal-50 text-teal-900 dark:border-teal-400/35 dark:bg-teal-950 dark:text-teal-200',
  B3: 'border-violet-200 bg-violet-50 text-violet-900 dark:border-violet-400/35 dark:bg-violet-950 dark:text-violet-200',
}

const steps = ['블록 나누기', '복제 위치 정하기', '사본 저장하기', '장애 시 읽기']
const initialStepByConcept: Partial<Record<string, number>> = {
  'hadoop-hdfs': 1,
  'hadoop-metadata': 1,
  'hadoop-write': 2,
  'hadoop-topology': 2,
  'hadoop-read': 3,
  'hadoop-failures': 3,
}
const panelClass = 'rounded-xl border border-slate-200 bg-white p-3 dark:border-white/15 dark:bg-slate-950/45'
const stepButtonClass = 'min-h-11 rounded-lg border px-2.5 py-2 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt dark:focus-visible:outline-blue-300'

function NodePill({ node }: { node: NodeId }) {
  return (
    <span className="inline-flex min-w-8 justify-center rounded-md border border-slate-300 bg-white px-1.5 py-0.5 font-bold text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">
      <span className="sr-only">DataNode </span>{node}
    </span>
  )
}

function BlockPill({ block }: { block: BlockId }) {
  return <span className={`inline-flex min-w-8 justify-center rounded-md border px-1.5 py-0.5 font-bold ${blockColors[block]}`}>{block}</span>
}

export function HdfsFlow({ conceptId }: { conceptId: string }) {
  const headingId = useId()
  const panelId = useId()
  const [step, setStep] = useState(initialStepByConcept[conceptId] ?? 0)

  return (
    <section aria-labelledby={headingId} className="mt-4 min-w-0 rounded-xl border border-blue-200 bg-slate-50/80 p-3 text-slate-800 dark:border-blue-400/25 dark:bg-slate-950/35 dark:text-slate-100 sm:p-4">
      <h4 id={headingId} className="font-extrabold text-ink dark:text-white">HDFS 블록 복제 따라가기</h4>
      <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">가상 예시 · 파일 257 MiB · 블록 크기 128 MiB · 복제 계수 2</p>

      <div role="group" aria-label="HDFS 단계 선택" className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {steps.map((label, index) => (
          <button key={label} type="button" aria-controls={panelId} aria-current={step === index ? 'step' : undefined} onClick={() => setStep(index)} className={`${stepButtonClass} ${step === index ? 'border-cobalt bg-cobalt text-white dark:border-blue-300 dark:bg-blue-300 dark:text-slate-950' : 'border-slate-200 bg-white hover:border-cobalt/60 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-300'}`}>
            {index + 1}. {label}
          </button>
        ))}
      </div>

      <div id={panelId} className="mt-3" aria-live="polite">
        {step === 0 && (
          <div className={panelClass}>
            <p className="text-sm leading-6"><strong>파일 257 MiB</strong>를 최대 128 MiB씩 나눠요.</p>
            <ul className="mt-3 grid grid-cols-3 gap-1.5" aria-label="파일의 논리 블록 3개">
              {blocks.map((block) => (
                <li key={block.id} className={`rounded-lg border p-2 text-sm ${blockColors[block.id]}`}>
                  <span className="block font-extrabold">{block.id}</span>
                  <span className="block tabular-nums">{block.size} MiB</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm leading-6">128 + 128 + 1 = 257 MiB. 마지막 B3에는 남은 1 MiB만 들어가요.</p>
          </div>
        )}

        {step === 1 && (
          <div className={panelClass}>
            <p className="text-sm leading-6">클라이언트가 <strong>NameNode</strong>에 쓰기 요청을 보내면 NameNode가 블록별로 사본을 둘 DataNode를 정해요.</p>
            <ul className="mt-3 space-y-1.5 text-sm" aria-label="NameNode가 지정한 블록별 DataNode">
              {blocks.map((block) => (
                <li key={block.id} className="flex flex-wrap items-center gap-2">
                  <BlockPill block={block.id} />
                  <span aria-hidden="true" className="text-slate-500 dark:text-slate-400">→</span>
                  {block.targets.map((node) => <NodePill key={node} node={node} />)}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm leading-6">NameNode는 파일과 블록의 연결, 사본 위치를 관리해요. 블록 내용은 DataNode에 저장돼요.</p>
          </div>
        )}

        {step === 2 && (
          <div className={panelClass}>
            <p className="text-sm leading-6">클라이언트가 첫 DataNode에 블록을 보내면, 첫 노드가 다음 DataNode로 넘겨요.</p>
            <ul className="mt-3 space-y-1.5 text-sm" aria-label="블록별 쓰기 경로">
              {blocks.map((block) => (
                <li key={block.id} className="flex flex-wrap items-center gap-1.5">
                  <BlockPill block={block.id} />
                  <span>클라이언트</span>
                  {block.targets.map((node) => (
                    <span key={node} className="inline-flex items-center gap-1.5">
                      <span className="text-slate-500 dark:text-slate-400">→</span><NodePill node={node} />
                    </span>
                  ))}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm leading-6">저장 확인(ACK)은 반대 방향으로 돌아와요. B1의 경우 B → A → 클라이언트예요.</p>
            <table className="mt-3 w-full text-center text-xs tabular-nums sm:text-sm">
              <caption className="pb-2 text-left text-sm font-bold">DataNode별 저장 결과</caption>
              <thead className="border-y border-slate-200 dark:border-slate-700">
                <tr>
                  <th scope="col" className="py-2 text-left">노드</th>
                  {blocks.map(({ id }) => <th key={id} scope="col" className={`border-x border-slate-200 px-0.5 dark:border-slate-700 ${blockColors[id]}`}>{id}</th>)}
                  <th scope="col" className="px-0.5">합계</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {nodes.map((node) => (
                  <tr key={node}>
                    <th scope="row" className="py-2 text-left">{node}</th>
                    {blocks.map(({ id, size, targets }) => (
                      <td key={id} className="px-0.5">
                        {targets.includes(node)
                          ? <span className={`inline-block rounded-md border px-1 py-0.5 font-bold ${blockColors[id]}`}>{size}</span>
                          : <><span aria-hidden="true">–</span><span className="sr-only">사본 없음</span></>}
                      </td>
                    ))}
                    <td className="px-0.5 font-bold">{blocks.reduce((sum, block) => sum + (block.targets.includes(node) ? block.size : 0), 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">표의 단위는 MiB예요. 대시는 그 노드에 사본이 없다는 뜻이에요.</p>
            <p className="mt-3 text-sm leading-6">파일의 <strong>논리 블록 3개</strong>를 각각 두 벌씩 저장하므로 <strong>사본은 6개</strong>예요. 블록 내용만 합치면 <strong>257 × 2 = 514 MiB</strong>예요.</p>
          </div>
        )}

        {step === 3 && (
          <div className={panelClass}>
            <p className="text-sm leading-6"><strong>DataNode A</strong>가 멈췄다고 가정해요. 장애가 확인되면 클라이언트는 NameNode에서 남은 사본 위치를 받아 DataNode에서 직접 읽어요.</p>
            <ul className="mt-3 space-y-1.5 text-sm" aria-label="DataNode A 장애 후 읽을 수 있는 사본">
              {blocks.map((block) => (
                <li key={block.id} className="flex flex-wrap items-center gap-2">
                  <BlockPill block={block.id} />
                  <span aria-hidden="true" className="text-slate-500 dark:text-slate-400">→</span>
                  {block.targets.filter((node) => node !== 'A').map((node, index) => (
                    <span key={node} className="inline-flex items-center gap-2">{index > 0 && '또는'}<NodePill node={node} /></span>
                  ))}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm leading-6">B1과 B3은 각각 사본 1개만 남았어요. NameNode는 남은 사본을 바탕으로 복제 계수 2를 되찾도록 재복제를 지시할 수 있어요.</p>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={() => setStep(step - 1)} disabled={step === 0} aria-controls={panelId} className={`${stepButtonClass} border-slate-300 bg-white hover:border-cobalt disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900`}>이전 단계</button>
        <span className="text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300" role="status" aria-label="현재 단계">{step + 1} / {steps.length}</span>
        <button type="button" onClick={() => setStep(step + 1)} disabled={step === steps.length - 1} aria-controls={panelId} className={`${stepButtonClass} border-slate-300 bg-white hover:border-cobalt disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900`}>다음 단계</button>
      </div>
    </section>
  )
}
