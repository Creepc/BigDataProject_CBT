import { useId, useState } from 'react'

const steps = [
  { label: 'Map', title: '단어마다 (키, 1) 만들기' },
  { label: 'Partition', title: '키마다 도착할 Reducer 정하기' },
  { label: 'Shuffle·Sort', title: '같은 키의 값 모으기' },
  { label: 'Reduce', title: '키별로 값을 더하고 출력하기' },
]

const firstStepByConcept: Partial<Record<string, number>> = {
  'mr-partition': 1,
  'mr-skew': 1,
  'mr-shuffle': 2,
  'mr-reducer': 3,
  'mr-ordering': 3,
}

const mappers = [
  { id: 1, words: ['사과', '배', '사과'] },
  { id: 2, words: ['배', '바나나', '사과'] },
] as const

type Word = typeof mappers[number]['words'][number]

const keyColors: Record<Word, string> = {
  사과: 'bg-blue-100 text-blue-950 dark:bg-blue-950 dark:text-blue-100',
  배: 'bg-teal-100 text-teal-950 dark:bg-teal-950 dark:text-teal-100',
  바나나: 'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-100',
}

const reducerPartitions = [
  { id: 0, keys: ['바나나', '사과'] },
  { id: 1, keys: ['배'] },
] as const

const reducers = reducerPartitions.map(({ id, keys }) => ({
  id,
  groups: keys.map((key) => {
    const valuesByMapper = mappers.map(({ words }) => words.filter((word) => word === key).map(() => 1))
    return { key, valuesByMapper, values: valuesByMapper.flat() }
  }),
}))

const cardClass = 'min-w-0 rounded-xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-slate-900/50'
const controlClass = 'rounded-lg border text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 dark:focus-visible:ring-blue-300 dark:focus-visible:ring-offset-slate-900'
const navigationClass = `${controlClass} min-h-11 border-slate-200 bg-white px-2.5 hover:border-cobalt disabled:opacity-50 disabled:hover:border-slate-200 dark:border-white/20 dark:bg-slate-900 dark:hover:border-blue-300 dark:disabled:hover:border-white/20`

function MapperOutputs() {
  return (
    <>
      <p>각 Mapper는 입력에서 단어가 나올 때마다 값 1을 붙여 내보내요.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {mappers.map(({ id, words }) => (
          <div key={id} className={cardClass}>
            <p className="font-bold">Mapper {id} 출력</p>
            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={`Mapper ${id}의 키·값 쌍`}>
              {words.map((word, index) => (
                <li key={index} className={`rounded-md px-2 py-0.5 font-mono ${keyColors[word]}`}>
                  ({word}, 1)
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  )
}

function PartitionTable() {
  return (
    <>
      <p>이 예제에서는 사과와 바나나를 0번에, 배를 1번에 보내기로 정했어요. 실제 Hadoop에서는 Partitioner가 이 번호를 계산하고, 기본 Partitioner는 키의 해시를 사용해요.</p>
      <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">각 키의 발신 Mapper와 도착 Reducer</caption>
          <thead className="bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
            <tr>
              <th scope="col" className="px-2 py-2 sm:px-3">키</th>
              {mappers.map(({ id }) => (
                <th key={id} scope="col" className="px-2 py-2 sm:px-3">Mapper {id}</th>
              ))}
              <th scope="col" className="px-2 py-2 sm:px-3">도착지</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white dark:divide-white/10 dark:bg-slate-900/50">
            {reducers.flatMap(({ id, groups }) => groups.map(({ key, valuesByMapper }) => (
              <tr key={key}>
                <th scope="row" className="px-2 py-2 font-bold sm:px-3"><span className={`rounded-md px-1 py-0.5 ${keyColors[key]}`}>{key}</span></th>
                {valuesByMapper.map((values, index) => (
                  <td key={mappers[index].id} className="px-2 py-2 tabular-nums sm:px-3">
                    {values.length ? values.join(', ') : '없음'}
                  </td>
                ))}
                <td className="px-2 py-2 font-bold text-cobalt dark:text-blue-300 sm:px-3">Reducer {id}</td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function ReducerGroups({ showOutput }: { showOutput: boolean }) {
  return (
    <>
      {showOutput ? (
        <p>Reducer는 키별로 모인 값을 더해 결과를 출력해요. Reducer가 두 개라 결과도 두 파트에 저장돼요.</p>
      ) : (
        <p>프레임워크가 각 Reducer에 해당하는 Mapper 출력을 모아 키 순서로 합치고, 같은 키의 값끼리 묶어요. 0번에 도착한 바나나와 사과는 각각 따로 묶여요.</p>
      )}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {reducers.map(({ id, groups }) => (
          <div key={id} className={cardClass}>
            <p className="font-bold text-cobalt dark:text-blue-300">
              Reducer {id}{showOutput ? ` · 출력 파트 ${id}` : ' · 입력 그룹'}
            </p>
            <dl className="mt-1.5 divide-y divide-slate-100 dark:divide-white/10">
              {groups.map(({ key, values }) => (
                <div key={key} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-1.5">
                  <dt className={`rounded-md px-2 font-bold ${keyColors[key]}`}>{key}</dt>
                  <dd className="font-mono tabular-nums">
                    {showOutput ? <>{values.join(' + ')} = <strong>{values.reduce((sum, value) => sum + value, 0)}</strong></> : `[${values.join(', ')}]`}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </>
  )
}

export function MapReduceFlow({ conceptId }: { conceptId: string }) {
  const id = useId()
  const [step, setStep] = useState(firstStepByConcept[conceptId] ?? 0)

  return (
    <section aria-labelledby={`${id}-title`} className="mt-4 min-w-0 rounded-xl border border-blue-200 bg-slate-50/80 p-3 text-slate-800 dark:border-blue-400/25 dark:bg-slate-950/35 dark:text-slate-100 sm:p-4">
      <h4 id={`${id}-title`} className="font-extrabold text-ink dark:text-white">MapReduce 흐름 따라가기</h4>
      <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">가상 예시 · 두 입력 줄에서 단어별 등장 횟수 세기</p>
      <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
        {mappers.map(({ id: mapperId, words }) => (
          <div key={mapperId} className="flex flex-wrap gap-x-2 rounded-lg bg-slate-100 px-2.5 py-1.5 dark:bg-white/5">
            <dt className="font-bold">Mapper {mapperId} 입력</dt>
            <dd>{words.join(' ')}</dd>
          </div>
        ))}
      </dl>

      <ol aria-label="MapReduce 단계 선택" className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {steps.map(({ label }, index) => (
          <li key={label}>
            <button
              type="button"
              aria-controls={`${id}-stage`}
              aria-current={step === index ? 'step' : undefined}
              className={`${controlClass} min-h-11 w-full px-2 py-1.5 ${step === index ? 'border-cobalt bg-cobalt text-white' : 'border-slate-200 bg-white hover:border-cobalt dark:border-white/20 dark:bg-slate-900 dark:hover:border-blue-300'}`}
              onClick={() => setStep(index)}
            >
              {index + 1}. {label}
            </button>
          </li>
        ))}
      </ol>

      <div id={`${id}-stage`} className="mt-3 text-sm leading-6" aria-live="polite">
        <h5 className="mb-1 font-extrabold text-ink dark:text-white">{steps[step].title}</h5>
        {step === 0 && <MapperOutputs />}
        {step === 1 && <PartitionTable />}
        {step >= 2 && <ReducerGroups showOutput={step === 3} />}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button type="button" className={navigationClass} disabled={step === 0} onClick={() => setStep(step - 1)}>
          이전 단계
        </button>
        <span className="text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">{step + 1} / {steps.length}</span>
        <button type="button" className={navigationClass} disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>
          다음 단계
        </button>
      </div>
    </section>
  )
}
