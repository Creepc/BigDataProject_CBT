import type { QuestionVisual } from '@/types'

export interface ExamConcept {
  id: string
  title: string
  summary: string
  tip: string
  source: string
}

export type ExamItem = readonly [
  conceptId: string,
  prompt: string,
  choices: readonly [correct: string, distractor1: string, distractor2: string, distractor3: string],
  steps: readonly [string, string, ...string[]],
  visual?: QuestionVisual,
]

export interface ExamTopic {
  id: string
  title: string
  concepts: readonly ExamConcept[]
  rounds: readonly (readonly ExamItem[])[]
}
