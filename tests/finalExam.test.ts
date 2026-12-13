import { describe, expect, it } from 'vitest'
import { conceptById, finalExamBanks, finalExamConcepts, finalExamRounds, finalExamTopics } from '@/data/finalExam'
import { finalExamExamples } from '@/data/finalExam/examples'
import { emptyFinalExamAttempt, scoreFinalExamRound } from '@/lib/finalExamProgress'

describe('final exam practice', () => {
  it('states the clock alignment and boundaries in the time-window questions', () => {
    const questions = finalExamRounds.flatMap((round) => round.questions)
    const cases = [
      { id: 'term-2-foundations-8', expected: '[10:00, 10:05)' },
      { id: 'term-4-foundations-3', expected: '[10:00, 10:10)과 [10:05, 10:15)' },
    ]
    for (const { id, expected } of cases) {
      const question = questions.find((item) => item.id === id)
      if (!question) throw new Error(`Missing time-window question ${id}`)
      expect(question.prompt).toContain('매시 00분, 05분, 10분')
      expect(question.prompt).toMatch(/시작.*포함.*끝.*제외/)
      expect(question.options[question.correctIndex]).toBe(expected)
    }
  })

  it('keeps a specific explanation attached to each distractor after reordering', () => {
    for (const { topic, wrongReasons } of finalExamBanks) {
      const authoredQuestions = topic.rounds.flat()
      expect(wrongReasons).toHaveLength(authoredQuestions.length)
      for (const [index, item] of authoredQuestions.entries()) {
        const question = finalExamRounds.flatMap((round) => round.questions).find((candidate) => candidate.prompt === item[1])
        const reasons = wrongReasons[index]
        expect(reasons).toHaveLength(3)
        expect(new Set(reasons).size).toBe(3)
        expect(reasons.every((reason) => reason.trim().length >= 12 && !/\r|\n/.test(reason))).toBe(true)
        if (!question) throw new Error(`Missing exam question: ${item[1]}`)
        expect(question.optionReasons[question.correctIndex]).toBeUndefined()
        const actual = question.options.map((option, position) => [option, question.optionReasons[position]])
        expect(Object.fromEntries(actual)).toEqual(Object.fromEntries(item[2].map((option, position) => [option, reasons[position - 1]])))
      }
    }
  })

  it('connects every Hadoop and MapReduce concept to a short worked example', () => {
    for (const { topic } of finalExamBanks.filter(({ topic }) => ['hadoop', 'mapreduce'].includes(topic.id))) {
      for (const concept of topic.concepts) {
        const example = finalExamExamples[concept.id]
        expect(example?.input.trim().length).toBeGreaterThan(10)
        expect(example?.steps.length).toBeGreaterThanOrEqual(2)
        expect(example?.steps.every(({ label, detail }) => label.trim() && detail.trim())).toBe(true)
      }
    }
    expect(Object.keys(finalExamExamples).every((id) => conceptById.has(id))).toBe(true)
  })

  it('interleaves four topics into ten full papers with balanced option positions', () => {
    expect(finalExamRounds).toHaveLength(10)
    expect(finalExamTopics).toHaveLength(4)
    for (const topic of finalExamTopics) {
      expect(topic.rounds).toHaveLength(10)
      for (const round of topic.rounds) expect(round).toHaveLength(10)
    }
    for (const round of finalExamRounds) {
      expect(round.questions).toHaveLength(40)
      expect([0, 1, 2, 3].map((index) => round.questions.filter((item) => item.correctIndex === index).length)).toEqual([10, 10, 10, 10])
      for (const topic of finalExamTopics) {
        const ids = new Set(topic.concepts.map((concept) => concept.id))
        expect(round.questions.filter((question) => ids.has(question.conceptId))).toHaveLength(10)
      }
    }
  })

  it('provides original stems and explained, valid choices connected to all concepts', () => {
    const items = finalExamRounds.flatMap((round) => round.questions)
    expect(new Set(items.map((item) => item.id)).size).toBe(400)
    expect(new Set(items.map((item) => item.prompt.replace(/\s/g, ''))).size).toBe(400)
    expect(conceptById.size).toBe(finalExamConcepts.length)
    for (const question of items) {
      expect(new Set(question.options)).toHaveProperty('size', 4)
      expect(conceptById.has(question.conceptId)).toBe(true)
      expect(question.steps.length).toBeGreaterThanOrEqual(2)
      expect(question.steps.every((step) => step.trim().length >= 10)).toBe(true)
      const topic = finalExamTopics.find((item) => item.concepts.some((concept) => concept.id === question.conceptId))
      const authored = topic?.rounds.flat().find((item) => item[1] === question.prompt)
      expect(question.options[question.correctIndex]).toBe(authored?.[2][0])
    }
    for (const concept of finalExamConcepts) {
      expect(items.filter((item) => item.conceptId === concept.id).length).toBeGreaterThanOrEqual(2)
      expect(concept.summary.length).toBeGreaterThanOrEqual(50)
      expect(concept.source).not.toBe('')
    }
    expect(items.some((item) => item.prompt.includes('3V'))).toBe(true)
    expect(items.some((item) => item.prompt.includes('HDFS') && item.options.includes('Hadoop Distributed File System'))).toBe(true)
    expect(new Set(items.flatMap((item) => item.visual ? [item.visual.kind] : [])).size).toBe(6)
  })

  it('counts correct unaided answers independently of hints and unanswered items', () => {
    const round = finalExamRounds[0]
    const [first, second, third, fourth] = round.questions
    const summary = scoreFinalExamRound(round, {
      ...emptyFinalExamAttempt(),
      answers: {
        [first.id]: first.correctIndex,
        [second.id]: second.correctIndex,
        [third.id]: (third.correctIndex + 1) % 4,
      },
      revealed: [second.id, fourth.id],
      submitted: true,
    })
    expect(summary).toEqual({ answered: 3, correct: 2, unaidedCorrect: 1, revealed: 2, score: 5 })
  })
})
