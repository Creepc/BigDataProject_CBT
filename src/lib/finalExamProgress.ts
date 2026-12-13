import { finalExamRounds, type FinalExamRound } from '@/data/finalExam'

export interface FinalExamAttempt {
  answers: Record<string, number>
  revealed: string[]
  current: number
  submitted: boolean
}

export type FinalExamProgress = Record<string, FinalExamAttempt>
const storageKey = 'bigdata-final-exam-progress-v1'

export const emptyFinalExamAttempt = (): FinalExamAttempt => ({
  answers: {},
  revealed: [],
  current: 0,
  submitted: false,
})

export function readFinalExamProgress(): FinalExamProgress {
  try {
    const stored = JSON.parse(window.localStorage.getItem(storageKey) ?? '{}')
    const progress: FinalExamProgress = {}
    for (const round of finalExamRounds) {
      const attempt = stored?.[round.id]
      if (!attempt || typeof attempt !== 'object') continue
      const answers: Record<string, number> = {}
      for (const question of round.questions) {
        const answer = attempt.answers?.[question.id]
        if (Number.isInteger(answer) && answer >= 0 && answer < question.options.length) answers[question.id] = answer
      }
      const revealed: string[] = Array.isArray(attempt.revealed)
        ? round.questions.filter((question) => attempt.revealed.includes(question.id)).map((question) => question.id)
        : []
      const current = Number.isInteger(attempt.current)
        ? Math.max(0, Math.min(attempt.current, round.questions.length - 1))
        : 0
      progress[round.id] = { answers, revealed, current, submitted: attempt.submitted === true }
    }
    return progress
  } catch {
    return {}
  }
}

export function persistFinalExamProgress(progress: FinalExamProgress) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(progress))
    return true
  } catch {
    return false
  }
}

export function scoreFinalExamRound(round: FinalExamRound, attempt: FinalExamAttempt) {
  const aidedIds = new Set(attempt.revealed)
  let answered = 0
  let correct = 0
  let unaidedCorrect = 0
  let revealed = 0
  for (const question of round.questions) {
    const aided = aidedIds.has(question.id)
    if (aided) revealed += 1
    if (attempt.answers[question.id] === undefined) continue
    answered += 1
    if (attempt.answers[question.id] === question.correctIndex) {
      correct += 1
      if (!aided) unaidedCorrect += 1
    }
  }
  return { answered, correct, unaidedCorrect, revealed, score: (correct * 100) / round.questions.length }
}
