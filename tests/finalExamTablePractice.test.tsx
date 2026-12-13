import { createHash } from 'node:crypto'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { conceptById, finalExamRounds, finalExamTablePractice } from '@/data/finalExam'
import { emptyFinalExamAttempt, persistFinalExamProgress, readFinalExamProgress, scoreFinalExamRound } from '@/lib/finalExamProgress'
import { FinalExamPage } from '@/pages/FinalExamPage'

describe('final exam table practice', () => {
  beforeEach(() => {
    const stored = new Map<string, string>()
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => stored.set(key, value),
      },
    })
  })

  afterEach(() => vi.unstubAllGlobals())

  it('keeps all published rounds and answer positions intact', () => {
    const answerKeys = finalExamRounds.map(({ id, questions }) => [id, questions.map(({ id, correctIndex }) => [id, correctIndex])])
    const digest = createHash('sha256').update(JSON.stringify(answerKeys)).digest('hex')
    expect(digest).toBe('b9713fae64d930dcaf943f2200f87b3da952f52e02b9c3b584ec24f4914d339d')
  })

  it('offers sixteen new table questions with balanced answers and individual explanations', () => {
    const { questions } = finalExamTablePractice
    const oldQuestions = finalExamRounds.flatMap((round) => round.questions)
    expect(questions).toHaveLength(16)
    expect(new Set([...oldQuestions, ...questions].map(({ id }) => id)).size).toBe(oldQuestions.length + questions.length)
    expect(new Set([...oldQuestions, ...questions].map(({ prompt }) => prompt)).size).toBe(oldQuestions.length + questions.length)
    expect(questions.filter(({ conceptId }) => conceptId.startsWith('hadoop-'))).toHaveLength(8)
    expect(questions.filter(({ conceptId }) => conceptId.startsWith('mr-'))).toHaveLength(8)
    expect([0, 1, 2, 3].map((index) => questions.filter((question) => question.correctIndex === index).length)).toEqual([4, 4, 4, 4])

    for (const question of questions) {
      const { table, options, correctIndex, optionReasons, steps, conceptId } = question
      if (!table) throw new Error(`Question ${question.id} is missing its evidence table`)
      expect(conceptById.has(conceptId)).toBe(true)
      expect(table.caption.trim()).not.toBe('')
      expect(table.rows.length).toBeGreaterThanOrEqual(2)
      expect(table.rows.every((row) => row.length === table.columns.length)).toBe(true)
      expect(new Set(options).size).toBe(4)
      expect(optionReasons[correctIndex]).toBeUndefined()
      const distractorReasons = optionReasons.filter((_, index) => index !== correctIndex)
      expect(new Set(distractorReasons).size).toBe(3)
      expect(distractorReasons.every((reason) => reason?.trim() && !/[\r\n]/.test(reason))).toBe(true)
      expect(steps.length).toBeGreaterThanOrEqual(2)
    }
  })

  it('renders prompt evidence before the choices and reveals the solution only when opened', () => {
    const { id, questions: [first] } = finalExamTablePractice
    const renderPractice = () => renderToStaticMarkup(<FinalExamPage params={{ round: id }} navigate={() => {}} />)
    const beforeHelp = renderPractice()
    expect(beforeHelp).toContain('표 읽기 연습')
    expect(beforeHelp).toContain('문제 1 / 16')
    expect(beforeHelp).toContain(first.table?.caption)
    expect(beforeHelp.match(/type="radio"/g)).toHaveLength(4)
    expect(beforeHelp.indexOf('<table')).toBeLessThan(beforeHelp.indexOf('type="radio"'))
    expect(beforeHelp).not.toContain('aria-label="정답과 풀이 과정"')

    persistFinalExamProgress({ [id]: { ...emptyFinalExamAttempt(), revealed: [first.id] } })
    const withHelp = renderPractice()
    expect(withHelp).toContain('aria-label="정답과 풀이 과정"')
    expect(withHelp).toContain('오답 해설')
    expect(withHelp).toContain(first.steps[0])
    expect(withHelp).toContain('0/16 응답 · 풀이 열람 1문항')
  })

  it('saves practice separately from a previous round and scores it using sixteen questions', () => {
    const [oldRound] = finalExamRounds
    const oldQuestion = oldRound.questions[1]
    const [first] = finalExamTablePractice.questions
    const oldAttempt = { ...emptyFinalExamAttempt(), current: 1, answers: { [oldQuestion.id]: oldQuestion.correctIndex } }
    const practiceAttempt = { ...emptyFinalExamAttempt(), answers: { [first.id]: first.correctIndex }, revealed: [first.id] }
    persistFinalExamProgress({ [oldRound.id]: oldAttempt })
    persistFinalExamProgress({ ...readFinalExamProgress(), [finalExamTablePractice.id]: practiceAttempt })

    const restored = readFinalExamProgress()
    expect(restored[oldRound.id]).toEqual(oldAttempt)
    expect(restored[finalExamTablePractice.id]).toEqual(practiceAttempt)
    expect(scoreFinalExamRound(finalExamTablePractice, practiceAttempt)).toEqual({
      answered: 1, correct: 1, unaidedCorrect: 0, revealed: 1, score: 6.25,
    })
  })
})
