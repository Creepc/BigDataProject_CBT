import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { conceptById, finalExamNewScope, finalExamRounds, finalExamSets, finalExamTablePractice } from '@/data/finalExam'
import { focus20Eda } from '@/data/finalExam/focus20Eda'
import { emptyFinalExamAttempt, scoreFinalExamRound } from '@/lib/finalExamProgress'
import { FinalExamPage } from '@/pages/FinalExamPage'

describe('20-question final exam focused on the new scope', () => {
  it('adds one set with four earlier questions and sixteen later ones, with four explained options each', () => {
    const { questions } = finalExamNewScope
    const earlier = focus20Eda.slice(0, 4)
    const later = questions.filter((question) => !earlier.includes(question))
    const all = finalExamSets.flatMap((set) => set.questions)

    expect(finalExamSets).toEqual([...finalExamRounds, finalExamTablePractice, finalExamNewScope])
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
})
