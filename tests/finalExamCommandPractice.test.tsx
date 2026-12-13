import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { conceptById, finalExamCommandPractice, finalExamNewScope } from '@/data/finalExam'
import { emptyFinalExamAttempt, persistFinalExamProgress, readFinalExamProgress } from '@/lib/finalExamProgress'
import { FinalExamPage } from '@/pages/FinalExamPage'

describe('final exam command practice', () => {
  it('provides six HDFS and six Streaming scenarios with four explained choices each', () => {
    const { questions } = finalExamCommandPractice
    expect(questions.filter(({ id }) => id.startsWith('term-command-hdfs-'))).toHaveLength(6)
    expect(questions.filter(({ id }) => id.startsWith('term-command-streaming-'))).toHaveLength(6)
    expect([0, 1, 2, 3].map((position) => questions.filter(({ correctIndex }) => correctIndex === position).length))
      .toEqual([3, 3, 3, 3])

    for (const question of questions) {
      expect(conceptById.has(question.conceptId)).toBe(true)
      expect(new Set(question.options).size).toBe(4)
      expect(new Set(question.optionReasons).size).toBe(4)
      expect(question.optionReasons.every((reason) => reason.trim() && !/[\r\n]/.test(reason))).toBe(true)
    }
  })

  it('opens from the round list and shows every choice reason only after opening help', () => {
    const storage = new Map<string, string>()
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
    })

    try {
      const { id, title, questions: [first] } = finalExamCommandPractice
      const render = (round?: string) => renderToStaticMarkup(<FinalExamPage params={round ? { round } : {}} navigate={() => {}} />)
      expect(render()).toContain(`${title} 시작하기`)
      expect(render(id)).toContain('문제 1 / 12')
      expect(render(id)).not.toContain('보기별 해설')

      const previousQuestion = finalExamNewScope.questions[0]
      const previousAttempt = { ...emptyFinalExamAttempt(), answers: { [previousQuestion.id]: previousQuestion.correctIndex } }
      const commandAttempt = { ...emptyFinalExamAttempt(), revealed: [first.id] }
      persistFinalExamProgress({ [finalExamNewScope.id]: previousAttempt, [id]: commandAttempt })
      expect(readFinalExamProgress()).toEqual({ [finalExamNewScope.id]: previousAttempt, [id]: commandAttempt })

      const withHelp = render(id)
      expect(withHelp).toContain('보기별 해설')
      expect(withHelp).toContain('0/12 응답 · 풀이 열람 1문항')
      for (const reason of first.optionReasons) expect(withHelp).toContain(reason)
      expect(render(finalExamNewScope.id)).toContain('1/20 응답 · 풀이 열람 0문항')
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
