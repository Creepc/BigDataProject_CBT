import { createHash } from 'node:crypto'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { conceptById, finalExamCommandPractice, finalExamFocusedRounds, finalExamNewScope, finalExamRounds, finalExamSets, finalExamTablePractice } from '@/data/finalExam'
import { focus20Eda } from '@/data/finalExam/focus20Eda'
import { emptyFinalExamAttempt, persistFinalExamProgress, readFinalExamProgress, scoreFinalExamRound } from '@/lib/finalExamProgress'
import { FinalExamPage } from '@/pages/FinalExamPage'

describe('20-question final exam focused on the new scope', () => {
  it('adds one set with four earlier questions and sixteen later ones, with four explained options each', () => {
    const { questions } = finalExamNewScope
    const earlier = focus20Eda.slice(0, 4)
    const later = questions.filter((question) => !earlier.includes(question))
    const all = finalExamSets.flatMap((set) => set.questions)

    expect(finalExamSets).toEqual([...finalExamRounds, finalExamTablePractice, finalExamNewScope, ...finalExamFocusedRounds, finalExamCommandPractice])
    expect(new Set(all.map(({ id }) => id)).size).toBe(all.length)
    const oldPrompts = new Set(all.filter((question) => !questions.includes(question)).map(({ prompt }) => prompt))
    expect(questions.every(({ prompt }) => !oldPrompts.has(prompt))).toBe(true)
    expect(questions).toHaveLength(20)
    expect(later).toHaveLength(16)
    expect(later.filter(({ conceptId }) => conceptId.startsWith('eda-'))).toHaveLength(4)
    expect(later.filter(({ conceptId }) => conceptId.startsWith('hadoop-'))).toHaveLength(6)
    expect(later.filter(({ conceptId }) => conceptId.startsWith('mr-'))).toHaveLength(6)
    expect([0, 1, 2, 3].map((position) => questions.filter(({ correctIndex }) => correctIndex === position).length)).toEqual([5, 5, 5, 5])
    for (const { conceptId, correctIndex, optionReasons, options, steps, table } of questions) {
      expect(conceptById.has(conceptId)).toBe(true)
      expect(new Set(options).size).toBe(4)
      expect(optionReasons).toHaveLength(4)
      expect(optionReasons.every((reason, index) => index === correctIndex ? reason === undefined : Boolean(reason?.trim()))).toBe(true)
      expect(steps.length).toBeGreaterThanOrEqual(2)
      if (table) expect(table.rows.every((row) => row.length === table.columns.length)).toBe(true)
    }
  })

  it('opens through the normal player and scores each of its twenty questions at five points', () => {
    const round = finalExamNewScope
    const first = round.questions[0]
    const page = renderToStaticMarkup(<FinalExamPage params={{ round: round.id }} navigate={() => {}} />)

    expect(page).toContain(round.title)
    expect(page).toContain('문제 1 / 20')
    expect(page).toContain('풀이과정 보기')
    expect(page).not.toContain('aria-label="정답과 풀이 과정"')
    expect(scoreFinalExamRound(round, {
      ...emptyFinalExamAttempt(),
      answers: { [first.id]: first.correctIndex },
    })).toMatchObject({ answered: 1, correct: 1, score: 5 })
  })

  it('keeps published question identities and answer positions and connects the four focused sets to concept review', () => {
    const answerKeys = finalExamSets.filter(({ id }) => id !== finalExamCommandPractice.id)
      .map(({ id, questions }) => [id, questions.map(({ id, correctIndex }) => [id, correctIndex])])
    expect(createHash('sha256').update(JSON.stringify(answerKeys)).digest('hex'))
      .toBe('abf3af1aef032961e4caa572cd58af2bc1eebbc821472ed04df9794a05814738')
    expect(finalExamFocusedRounds).toHaveLength(3)

    const allQuestions = finalExamSets.flatMap(({ questions }) => questions)
    expect(new Set(allQuestions.map(({ prompt }) => prompt)).size).toBe(allQuestions.length)
    const laterEdaConcepts = new Set([
      'eda-titanic', 'eda-missing', 'eda-grouping', 'eda-prep', 'eda-validation',
      'eda-classification', 'eda-metrics', 'eda-inference', 'eda-pca', 'eda-pca-meaning',
    ])
    for (const { questions } of finalExamFocusedRounds) {
      expect(questions).toHaveLength(20)
      expect(questions.filter(({ conceptId }) => conceptId.startsWith('hadoop-'))).toHaveLength(6)
      expect(questions.filter(({ conceptId }) => conceptId.startsWith('mr-'))).toHaveLength(6)
      expect(questions.filter(({ conceptId }) => laterEdaConcepts.has(conceptId))).toHaveLength(4)
      expect(questions.filter(({ table }) => table).length).toBeGreaterThanOrEqual(8)
      expect([0, 1, 2, 3].map((position) => questions.filter(({ correctIndex }) => correctIndex === position).length))
        .toEqual([5, 5, 5, 5])

      for (const { conceptId, correctIndex, optionReasons, options, relatedConceptIds, steps, table } of questions) {
        expect(conceptById.has(conceptId)).toBe(true)
        expect(options).toHaveLength(4)
        expect(new Set(options).size).toBe(4)
        expect(optionReasons).toHaveLength(4)
        expect(optionReasons[correctIndex]).toBeUndefined()
        expect(optionReasons.filter((_, index) => index !== correctIndex).every((reason) => reason?.trim() && !/[\r\n]/.test(reason))).toBe(true)
        expect(steps.length).toBeGreaterThanOrEqual(2)
        if (table) expect(table.rows.every((row) => row.length === table.columns.length)).toBe(true)
        if (relatedConceptIds) expect(relatedConceptIds.every((id) => id !== conceptId && conceptById.has(id))).toBe(true)
      }
    }

    const conceptCoverage = new Set([finalExamNewScope, ...finalExamFocusedRounds]
      .flatMap(({ questions }) => questions)
      .flatMap(({ conceptId, relatedConceptIds }) => [conceptId, ...(relatedConceptIds ?? [])]))
    expect([...conceptById.keys()].filter((id) => !conceptCoverage.has(id))).toEqual([])
  })

  it('loads each new set with independent progress and shows additional concepts with the revealed solution', () => {
    const storage = new Map<string, string>()
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
    })
    try {
      const [second, third, fourth] = finalExamFocusedRounds
      const relatedQuestion = second.questions.find(({ relatedConceptIds }) => relatedConceptIds?.length)
      const relatedId = relatedQuestion?.relatedConceptIds?.[0]
      const related = relatedId ? conceptById.get(relatedId) : undefined
      if (!relatedQuestion || !related) throw new Error('Expected a question with linked review')
      const secondAttempt = {
        ...emptyFinalExamAttempt(), current: second.questions.indexOf(relatedQuestion), revealed: [relatedQuestion.id],
      }
      const thirdAttempt = {
        ...emptyFinalExamAttempt(), answers: { [third.questions[0].id]: third.questions[0].correctIndex },
      }
      persistFinalExamProgress({ [second.id]: secondAttempt, [third.id]: thirdAttempt })
      expect(readFinalExamProgress()).toEqual({ [second.id]: secondAttempt, [third.id]: thirdAttempt })
      const render = (round: string) => renderToStaticMarkup(<FinalExamPage params={{ round }} navigate={() => {}} />)
      expect(render(second.id)).toContain(related.title)
      expect(render(second.id)).toContain('0/20 응답 · 풀이 열람 1문항')
      expect(render(third.id)).toContain('1/20 응답 · 풀이 열람 0문항')
      expect(render(fourth.id)).toContain('0/20 응답 · 풀이 열람 0문항')
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
