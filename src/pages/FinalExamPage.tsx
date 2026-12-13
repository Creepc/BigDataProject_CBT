import { BookOpen, Check, ChevronDown, CircleHelp, ClipboardList, RotateCcw } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { QuestionVisual } from '@/components/QuestionVisual'
import { ExamProcessVisual } from '@/components/finalExam/ExamProcessVisual'
import { PromptTable } from '@/components/finalExam/PromptTable'
import { ProgressBar, SearchInput } from '@/components/ui'
import {
  conceptById, finalExamCommandPractice, finalExamConcepts, finalExamFocusedRounds, finalExamNewScope, finalExamRounds,
  finalExamSets, finalExamTablePractice, finalExamTopics, type FinalExamQuestion, type FinalExamRound,
} from '@/data/finalExam'
import { finalExamExamples } from '@/data/finalExam/examples'
import type { ExamConcept } from '@/data/finalExam/types'
import { emptyFinalExamAttempt, persistFinalExamProgress, readFinalExamProgress, scoreFinalExamRound, type FinalExamAttempt } from '@/lib/finalExamProgress'
import type { NavigationTarget } from '@/types'

const choiceNumbers = ['①', '②', '③', '④']
const scoreFormat = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 })
const [focusedRound2, focusedRound3, focusedRound4] = finalExamFocusedRounds
const focusedPractice = [
  { set: finalExamNewScope, description: '1회 · 이전 범위 4문항 · 타이타닉부터 MapReduce까지 16문항' },
  { set: focusedRound2, description: '20문항 · 집단별 생존율 · HDFS 복제와 장애 · MapReduce 기본 흐름' },
  { set: focusedRound3, description: '20문항 · 전처리와 검증 · 하둡 구성 · Streaming과 부분 집계' },
  { set: focusedRound4, description: '20문항 · PCA 해석 · 하둡 실습 점검 · 셔플과 파티션 응용' },
  { set: finalExamTablePractice, description: `HDFS 사본 읽기와 MapReduce 키 분배·집계 · ${finalExamTablePractice.questions.length}문항` },
  { set: finalExamCommandPractice, description: `파일 복사·결과 확인·Streaming 실행 옵션 · ${finalExamCommandPractice.questions.length}문항` },
]

function WorkedExample({ conceptId }: { conceptId: string }) {
  const example = finalExamExamples[conceptId]
  if (!example) return null

  return (
    <div className="mt-5 rounded-xl border border-blue-200 bg-white/65 p-4 dark:border-blue-400/25 dark:bg-slate-950/40">
      <h4 className="text-base font-extrabold">단계별 예시 · {example.title}</h4>
      <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">{example.input}</p>
      <ol className="mt-4 list-decimal space-y-3 pl-6 marker:font-bold marker:text-cobalt dark:marker:text-blue-300">
        {example.steps.map(({ label, detail }) => (
          <li key={label} className="pl-1">
            <strong className="block text-sm">{label}</strong>
            <p className="mt-1 break-words text-sm leading-6 text-slate-700 dark:text-slate-200">{detail}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

function ConceptBody({ concept }: { concept: ExamConcept }) {
  return (
    <>
      <p className="whitespace-pre-line leading-7 text-slate-700 dark:text-slate-200">{concept.summary}</p>
      <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-200">
        <strong className="mr-2">시험 포인트</strong>{concept.tip}
      </p>
      <p className="mt-3 text-xs font-medium text-slate-600 dark:text-slate-300">학습 근거 · {concept.source}</p>
    </>
  )
}

function ConceptList({ activeConcept, openQuestion }: { activeConcept?: string; openQuestion: (round: string, question: string) => void }) {
  const activeTopic = finalExamTopics.find((topic) => topic.concepts.some((concept) => concept.id === activeConcept))
  const [topicId, setTopicId] = useState(activeTopic?.id ?? '')
  const [search, setSearch] = useState('')
  const target = useRef<HTMLDetailsElement>(null)
  const query = search.trim().toLowerCase()
  const groups = finalExamTopics.filter((topic) => !topicId || topic.id === topicId).map((topic) => ({
    ...topic,
    concepts: topic.concepts.filter((concept) => [concept.title, concept.summary, concept.tip].some((text) => text.toLowerCase().includes(query))),
  })).filter((topic) => topic.concepts.length)

  useEffect(() => {
    target.current?.scrollIntoView({ block: 'nearest' })
  }, [activeConcept])

  return (
    <section aria-labelledby="final-concept-heading">
      <div className="surface mb-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="final-concept-heading" className="section-title">개념 정리</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">{groups.reduce((sum, topic) => sum + topic.concepts.length, 0)}개 개념</p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(10rem,1fr)_2fr]">
          <select className="input" aria-label="개념 영역" value={topicId} onChange={(event) => setTopicId(event.target.value)}>
            <option value="">전체 영역</option>
            {finalExamTopics.map((topic) => <option key={topic.id} value={topic.id}>{topic.title}</option>)}
          </select>
          <SearchInput value={search} onChange={setSearch} placeholder="3V, HDFS, Combiner 등 검색" ariaLabel="기말고사 개념 검색" />
        </div>
      </div>
      {groups.length ? groups.map((topic) => (
        <section key={topic.id} aria-labelledby={`final-topic-${topic.id}`} className="mb-5">
          <h3 id={`final-topic-${topic.id}`} className="mb-2 px-1 text-base font-extrabold">{topic.title}</h3>
          <div className="surface divide-y divide-black/[0.08] dark:divide-white/10">
            {topic.concepts.map((concept) => {
              const example = finalExamRounds.find((round) => round.questions.some((question) => question.conceptId === concept.id))
              const question = example?.questions.find((question) => question.conceptId === concept.id)
              return (
                <details key={concept.id} ref={concept.id === activeConcept ? target : undefined} open={concept.id === activeConcept || undefined} className="group">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 font-bold sm:px-5">
                    {concept.title}<ChevronDown aria-hidden="true" size={17} className="shrink-0 text-slate-500 transition group-open:rotate-180" />
                  </summary>
                  <div className="px-4 pb-5 pt-1 sm:px-5">
                    <ConceptBody concept={concept} />
                    <ExamProcessVisual conceptId={concept.id} />
                    <WorkedExample conceptId={concept.id} />
                    {example && question && <button type="button" className="button-secondary mt-4" onClick={() => openQuestion(example.id, question.id)}>관련 문제 풀기</button>}
                  </div>
                </details>
              )
            })}
          </div>
        </section>
      )) : <p className="surface p-5 text-slate-600 dark:text-slate-300">검색어와 일치하는 개념이 없어요.</p>}
    </section>
  )
}

function Solution({ question, concept, id, showConcept }: {
  question: FinalExamQuestion
  concept: ExamConcept | undefined
  id: string
  showConcept: (concept: string) => void
}) {
  const related = question.relatedConceptIds?.map((id) => conceptById.get(id))
  const hasCorrectReason = Boolean(question.optionReasons[question.correctIndex])
  const optionExplanationTitle = hasCorrectReason ? '보기별 해설' : '오답 해설'
  return (
    <section id={id} className="mt-4 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-400/25 dark:bg-blue-950/35 sm:p-5" aria-label="정답과 풀이 과정">
      <h3 className="text-lg font-extrabold text-cobalt dark:text-blue-200">정답 {choiceNumbers[question.correctIndex]} {question.options[question.correctIndex]}</h3>
      <h4 className="mt-4 font-bold">풀이 과정</h4>
      {question.solutionTable && <PromptTable {...question.solutionTable} />}
      <ol className="mt-2 list-decimal space-y-2 pl-6 leading-7 text-slate-700 dark:text-slate-200">
        {question.steps.map((step, index) => <li key={index}>{step}</li>)}
      </ol>
      <ExamProcessVisual key={question.id} conceptId={question.conceptId} />
      <h4 className="mt-5 font-bold">{optionExplanationTitle}</h4>
      <ul aria-label={optionExplanationTitle} className="mt-2 space-y-2 text-sm leading-6 text-slate-700 dark:text-slate-200">
        {question.optionReasons.map((reason, index) => reason && (
          <li key={index} className="flex gap-2 rounded-lg bg-white/70 px-3 py-2 dark:bg-slate-950/35">
            <span className="shrink-0 font-extrabold text-slate-800 dark:text-slate-100">{choiceNumbers[index]}</span>
            <span className="min-w-0 break-words">
              {index === question.correctIndex && <strong className="mr-2 text-emerald-700 dark:text-emerald-300">정답</strong>}
              {reason}
            </span>
          </li>
        ))}
      </ul>
      {concept && (
        <div className="mt-5 border-t border-blue-200 pt-4 dark:border-blue-400/25">
          <h4 className="mb-2 text-base font-extrabold">관련 개념 · {concept.title}</h4>
          <ConceptBody concept={concept} />
          {related?.map((item) => item && (
            <details key={item.id} className="mt-3 rounded-lg border border-blue-200 bg-white/65 dark:border-blue-400/25 dark:bg-slate-950/35">
              <summary className="cursor-pointer px-3 py-2 text-sm font-bold">{item.title}</summary>
              <div className="px-3 pb-3"><ConceptBody concept={item} /></div>
            </details>
          ))}
          <WorkedExample conceptId={concept.id} />
          <button type="button" className="button-secondary mt-4" onClick={() => showConcept(concept.id)}>개념 정리에서 보기</button>
        </div>
      )}
    </section>
  )
}

function FinalExamPlayer({ round, attempt, onChange, onReset, showConcept }: {
  round: FinalExamRound
  attempt: FinalExamAttempt
  onChange: (attempt: FinalExamAttempt) => void
  onReset: () => void
  showConcept: (concept: string) => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  const focusNextQuestion = useRef(false)
  const confirmRegion = useRef<HTMLDivElement>(null)
  const confirmTrigger = useRef<HTMLButtonElement | null>(null)
  const solutionId = useId()
  const [confirmation, setConfirmation] = useState<'submit' | 'reset' | null>(null)
  const [closedSolutions, setClosedSolutions] = useState<string[]>([])
  const question = round.questions[attempt.current]
  const startedWithHelp = attempt.revealed.includes(question.id)
  const solutionOpen = (attempt.submitted || startedWithHelp) && !closedSolutions.includes(question.id)
  const score = scoreFinalExamRound(round, attempt)
  const total = round.questions.length
  const title = round.title ?? `${round.number}회 모의고사`

  useEffect(() => {
    if (focusNextQuestion.current) {
      heading.current?.focus({ preventScroll: true })
      heading.current?.scrollIntoView({ block: 'nearest' })
      focusNextQuestion.current = false
    }
  }, [attempt.current])
  useEffect(() => {
    if (confirmation) confirmRegion.current?.focus()
  }, [confirmation])

  const goToQuestion = (index: number) => {
    if (index === attempt.current) return
    focusNextQuestion.current = true
    onChange({ ...attempt, current: index })
  }

  const toggleSolution = () => {
    if (solutionOpen) {
      setClosedSolutions((current) => [...current, question.id])
      return
    }
    setClosedSolutions((current) => current.filter((id) => id !== question.id))
    if (!attempt.submitted && !startedWithHelp) onChange({ ...attempt, revealed: [...attempt.revealed, question.id] })
  }

  return (
    <section className="space-y-4" aria-label={title}>
      <div className="surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="section-title">{title}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300" aria-live="polite">
              {attempt.submitted ? `${scoreFormat.format(score.score)}점 · ${score.correct}/${total} 정답 · 풀이 미열람 정답 ${score.unaidedCorrect}개` : `${score.answered}/${total} 응답 · 풀이 열람 ${score.revealed}문항`}
            </p>
          </div>
          <button type="button" className={attempt.submitted ? 'button-secondary' : 'button-primary'} onClick={(event) => {
            confirmTrigger.current = event.currentTarget
            setConfirmation(attempt.submitted ? 'reset' : 'submit')
          }}>
            {attempt.submitted && <RotateCcw size={17} aria-hidden="true" />}
            {attempt.submitted ? '이 회차 다시 풀기' : '시험 제출'}
          </button>
        </div>
        <div className="mt-4"><ProgressBar value={(score.answered / total) * 100} /></div>
        {confirmation && (
          <div ref={confirmRegion} tabIndex={-1} className="mt-4 scroll-mt-20 rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-600/40 dark:bg-amber-950/30" role="region" aria-label={confirmation === 'submit' ? '시험 제출 확인' : '다시 풀기 확인'}>
            <p className="text-sm leading-6">
              {confirmation === 'submit'
                ? `미응답 ${total - score.answered}문항, 풀이를 먼저 본 문항 ${score.revealed}개예요. 제출하면 전체 해설과 결과를 확인할 수 있어요.`
                : '이 회차의 답안과 채점 결과를 지우고 1번부터 시작할까요?'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="button-secondary" onClick={() => {
                setConfirmation(null)
                confirmTrigger.current?.focus()
              }}>취소</button>
              <button type="button" className="button-primary" onClick={() => {
                setConfirmation(null)
                setClosedSolutions([])
                if (confirmation === 'submit') onChange({ ...attempt, submitted: true })
                else onReset()
                heading.current?.focus()
              }}>{confirmation === 'submit' ? '제출하고 채점' : '처음부터 다시 풀기'}</button>
            </div>
          </div>
        )}
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_16rem]">
        <article className="surface min-w-0 p-4 sm:p-6">
          <p className="mb-3 text-sm font-bold text-cobalt dark:text-blue-300">문제 {attempt.current + 1} / {total}</p>
          <h3 ref={heading} tabIndex={-1} className="scroll-mt-20 whitespace-pre-line break-words text-lg font-extrabold leading-8 md:text-xl">{question.prompt}</h3>
          {question.visual && <QuestionVisual visual={question.visual} showValues />}
          {question.table && <PromptTable {...question.table} />}
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">정답 하나를 선택하세요.</p>
          <fieldset className="mt-5 space-y-2" disabled={attempt.submitted}>
            <legend className="sr-only">선택지</legend>
            {question.options.map((option, index) => {
              const selected = attempt.answers[question.id] === index
              const isCorrect = solutionOpen && question.correctIndex === index
              const isWrong = solutionOpen && selected && !isCorrect
              return (
                <label key={option} className={`relative flex min-h-[52px] items-start gap-3 rounded-xl border px-3 py-3 leading-6 transition focus-within:ring-2 focus-within:ring-cobalt ${attempt.submitted ? '' : 'cursor-pointer hover:border-cobalt/60'} ${isCorrect ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/35' : isWrong ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/35' : selected ? 'border-cobalt bg-blue-50 dark:bg-blue-950/40' : 'border-slate-200 dark:border-white/10'}`}>
                  <input className="sr-only" type="radio" name={question.id} checked={selected} onChange={() => onChange({ ...attempt, answers: { ...attempt.answers, [question.id]: index } })} />
                  <span aria-hidden="true" className="w-6 shrink-0 text-center text-base font-bold">{choiceNumbers[index]}</span>
                  <span className="min-w-0 flex-1 break-words">{option}</span>
                  {isCorrect ? <span className="shrink-0 text-xs font-bold leading-6 text-emerald-800 dark:text-emerald-300">정답</span> : selected ? <span className="shrink-0 text-xs font-bold leading-6 text-cobalt dark:text-blue-300">내 선택</span> : null}
                </label>
              )
            })}
          </fieldset>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" className="button-secondary" aria-expanded={solutionOpen} aria-controls={solutionOpen ? solutionId : undefined} onClick={toggleSolution}>
              <CircleHelp aria-hidden="true" size={17} />{solutionOpen ? '풀이과정 닫기' : '풀이과정 보기'}
            </button>
            {startedWithHelp && <span className="text-sm text-slate-600 dark:text-slate-300">제출 전 풀이를 본 문항</span>}
          </div>
          {solutionOpen && <Solution id={solutionId} question={question} concept={conceptById.get(question.conceptId)} showConcept={showConcept} />}

          <div className="mt-6 flex flex-wrap justify-between gap-3">
            <button type="button" className="button-secondary" disabled={attempt.current === 0} onClick={() => goToQuestion(attempt.current - 1)}>이전 문제</button>
            {attempt.current < total - 1
              ? <button type="button" className="button-primary" onClick={() => goToQuestion(attempt.current + 1)}>다음 문제</button>
              : !attempt.submitted && <button type="button" className="button-primary" onClick={(event) => {
                confirmTrigger.current = event.currentTarget
                setConfirmation('submit')
              }}>시험 제출</button>}
          </div>
        </article>

        <nav className="surface p-4 xl:sticky xl:top-20" aria-label="문항 바로가기">
          <h3 className="mb-3 text-sm font-extrabold">문항 바로가기</h3>
          <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10 xl:grid-cols-5">
            {round.questions.map((item, index) => {
              const picked = attempt.answers[item.id]
              const aided = attempt.revealed.includes(item.id)
              const status = picked === undefined ? '미응답' : attempt.submitted ? (picked === item.correctIndex ? '정답' : '오답') : '응답'
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={index === attempt.current ? 'step' : undefined}
                  aria-label={`${index + 1}번 ${status}${aided ? ', 풀이 열람' : ''}`}
                  onClick={() => goToQuestion(index)}
                  className={`min-h-9 rounded-lg border px-0.5 py-1 text-sm font-bold tabular-nums ${index === attempt.current ? 'border-cobalt bg-cobalt text-white' : status === '정답' ? 'border-emerald-200 bg-emerald-100 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950 dark:text-emerald-200' : status === '오답' ? 'border-rose-200 bg-rose-100 text-rose-900 dark:border-rose-500/40 dark:bg-rose-950 dark:text-rose-200' : status === '응답' ? 'border-blue-200 bg-blue-100 text-blue-900 dark:border-blue-500/40 dark:bg-blue-950 dark:text-blue-200' : 'border-slate-200 hover:bg-blue-50 dark:border-white/10 dark:hover:bg-white/10'}`}
                >
                  {index + 1}{aided && <span aria-hidden="true" className="ml-0.5 text-current">·</span>}
                </button>
              )
            })}
          </div>
        </nav>
      </div>
    </section>
  )
}

export function FinalExamPage({ params, navigate }: {
  params: Record<string, string>
  navigate: (target: NavigationTarget) => void
}) {
  const [progress, setProgress] = useState(readFinalExamProgress)
  const [storageAvailable, setStorageAvailable] = useState(true)
  const round = finalExamSets.find((item) => item.id === params.round)
  const conceptPanel = params.section === 'concepts'
  const activeConcept = conceptById.has(params.concept) ? params.concept : undefined
  const attempt = round ? progress[round.id] ?? emptyFinalExamAttempt() : undefined
  const go = (next?: Record<string, string>) => navigate({ view: 'final-exam', params: next })
  const saveAttempt = (roundId: string, value: FinalExamAttempt) => {
    const updated = { ...progress, ...readFinalExamProgress(), [roundId]: value }
    setProgress(updated)
    setStorageAvailable(persistFinalExamProgress(updated))
  }
  const openQuestion = (roundId: string, questionId: string) => {
    const targetRound = finalExamRounds.find((item) => item.id === roundId)
    const index = targetRound?.questions.findIndex((item) => item.id === questionId) ?? -1
    if (index < 0) return
    saveAttempt(roundId, { ...(progress[roundId] ?? emptyFinalExamAttempt()), current: index })
    go({ round: roundId })
  }
  const showConcept = (id: string) => go({ section: 'concepts', concept: id })

  return (
    <div className="animate-enter">
      <header className="mb-5">
        <h1 className="page-title">기말고사</h1>
        <p className="mt-2 text-base leading-7 text-slate-700 dark:text-slate-200">빅데이터 개론부터 MapReduce까지. 4지선다형 기출 유형 연습 모의고사와 개념 정리.</p>
      </header>
      <nav className="mb-5 flex flex-wrap gap-2" aria-label="기말고사 메뉴">
        <button className={conceptPanel ? 'button-secondary' : 'button-primary'} type="button" aria-current={!conceptPanel ? 'page' : undefined} onClick={() => go()}><ClipboardList aria-hidden="true" size={17} />모의고사 목록</button>
        <button className={conceptPanel ? 'button-primary' : 'button-secondary'} type="button" aria-current={conceptPanel ? 'page' : undefined} onClick={() => go({ section: 'concepts' })}><BookOpen aria-hidden="true" size={17} />개념 정리</button>
      </nav>
      {!storageAvailable && <p className="mb-4 rounded-xl bg-amber-100 p-3 text-sm text-amber-950" role="status">이 브라우저에서 학습 기록을 저장할 수 없어요. 페이지를 닫으면 이번 기록이 사라질 수 있어요.</p>}
      {conceptPanel ? (
        <ConceptList key={activeConcept ?? 'all'} activeConcept={activeConcept} openQuestion={openQuestion} />
      ) : round && attempt ? (
        <FinalExamPlayer key={round.id} round={round} attempt={attempt} onChange={(value) => saveAttempt(round.id, value)} onReset={() => saveAttempt(round.id, emptyFinalExamAttempt())} showConcept={showConcept} />
      ) : (
        <section aria-labelledby="final-rounds">
          <div className="surface mb-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="final-rounds" className="section-title">기출 유형 모의고사</h2>
              <div className="flex flex-wrap gap-2 text-sm text-slate-700 dark:text-slate-200"><span>{finalExamRounds.length}회 · 회차당 40문항</span><span aria-hidden="true">·</span><span>{finalExamConcepts.length}개 개념</span></div>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">수업 범위로 새로 만든 예상 문제예요. 막히면 ‘풀이과정 보기’로 정답과 관련 개념을 확인하고, 나중에 같은 회차를 다시 풀 수 있어요.</p>
          </div>
          <div className="mb-4 grid gap-3 md:grid-cols-2">
            {focusedPractice.map(({ set, description }) => {
              const state = progress[set.id]
              const stats = state ? scoreFinalExamRound(set, state) : undefined
              const action = state?.submitted ? '결과 보기' : state ? '이어 풀기' : '시작하기'
              return (
                <article key={set.id} className={`surface flex flex-wrap items-center justify-between gap-3 border-blue-200 bg-blue-50/60 p-4 dark:border-blue-400/25 dark:bg-blue-950/25 sm:p-5 ${set.id === finalExamTablePractice.id || set.id === finalExamCommandPractice.id ? 'md:col-span-2' : ''}`}>
                  <div>
                    <h3 className="text-base font-extrabold">{set.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-200">{description}</p>
                    {stats && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      {state?.submitted
                        ? `${scoreFormat.format(stats.score)}점 · 풀이 미열람 정답 ${stats.unaidedCorrect}개`
                        : `${stats.answered}/${set.questions.length} 응답`}
                    </p>}
                  </div>
                  <button type="button" className="button-primary" aria-label={`${set.title} ${action}`} onClick={() => go({ round: set.id })}>
                    {action}
                  </button>
                </article>
              )
            })}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {finalExamRounds.map((item) => {
              const state = progress[item.id]
              const stats = state ? scoreFinalExamRound(item, state) : undefined
              return (
                <article className="surface flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5" key={item.id}>
                  <div>
                    <h3 className="text-base font-extrabold">{item.number}회 모의고사</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                      {state?.submitted && <Check size={16} className="text-emerald-700 dark:text-emerald-300" aria-hidden="true" />}
                      {state?.submitted ? `${stats?.score}점 · 풀이 미열람 정답 ${stats?.unaidedCorrect}개` : stats ? `${stats.answered}/40 응답` : '40문항 · 응시 전'}
                    </p>
                  </div>
                  <button type="button" className="button-secondary" aria-label={`${item.number}회 ${state?.submitted ? '결과 보기' : state ? '이어 풀기' : '시작하기'}`} onClick={() => go({ round: item.id })}>
                    {state?.submitted ? '결과 보기' : state ? '이어 풀기' : '시작하기'}
                  </button>
                </article>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
