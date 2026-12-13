import { foundationsTopic } from './foundations'
import { foundationsWrong } from './foundationsWrong'
import { edaTopic } from './eda'
import { edaWrong } from './edaWrong'
import { hadoopTopic } from './hadoop'
import { hadoopWrong } from './hadoopWrong'
import { mapreduceTopic } from './mapreduce'
import { mapreduceWrong } from './mapreduceWrong'
import { hdfsTableQuestions } from './hdfsTableQuestions'
import { mapReduceTableQuestions } from './mapReduceTableQuestions'
import { focus20Eda } from './focus20Eda'
import { focus20Hadoop } from './focus20Hadoop'
import { focus20MapReduce } from './focus20MapReduce'
import { focus20Round2 } from './focus20Round2'
import { focus20Round3 } from './focus20Round3'
import { focus20Round4 } from './focus20Round4'
import { commandPractice } from './commandPractice'
import type { ExerciseTable } from './tableExerciseTypes'
import type { ExamItem } from './types'

export const finalExamBanks = [
  { topic: foundationsTopic, wrongReasons: foundationsWrong },
  { topic: edaTopic, wrongReasons: edaWrong },
  { topic: hadoopTopic, wrongReasons: hadoopWrong },
  { topic: mapreduceTopic, wrongReasons: mapreduceWrong },
]
export const finalExamTopics = finalExamBanks.map(({ topic }) => topic)
export const finalExamConcepts = finalExamTopics.flatMap((topic) => topic.concepts)
export const conceptById = new Map(finalExamConcepts.map((concept) => [concept.id, concept]))

function balancedAnswerPositions(roundNumber: number) {
  const positions = Array.from({ length: 40 }, (_, index) => index % 4)
  let seed = (0x56a0cb91 ^ Math.imul(roundNumber, 0x9e3779b1)) >>> 0
  for (let index = positions.length - 1; index > 0; index -= 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const other = Math.floor((seed / 0x100000000) * (index + 1))
    const previous = positions[index]
    positions[index] = positions[other]
    positions[other] = previous
  }
  return positions
}

export const finalExamRounds = foundationsTopic.rounds.map((_, roundIndex) => {
  const id = String(roundIndex + 1)
  const positions = balancedAnswerPositions(roundIndex + 1)
  const questions = Array.from({ length: 10 }, (_, slot) => {
    // Rotate the topic order between lists and internal rows to vary the mix.
    const firstTopic = (slot * 3 + roundIndex) % finalExamTopics.length
    return finalExamBanks.map((_, offset) => {
      const { topic, wrongReasons } = finalExamBanks[(firstTopic + offset) % finalExamBanks.length]
      const [conceptId, prompt, choices, steps, visual] = topic.rounds[roundIndex][slot]
      const position = positions[slot * finalExamTopics.length + offset]
      const reasons = wrongReasons[roundIndex * topic.rounds[roundIndex].length + slot]
      const questionsDistractors = choices.slice(1).map((option, index) => ({ option, reason: reasons[index] }))
      const rotation = (roundIndex + offset + slot) % questionsDistractors.length
      const orderedChoices: { option: string; reason?: string }[] = [
        ...questionsDistractors.slice(rotation), ...questionsDistractors.slice(0, rotation),
      ]
      orderedChoices.splice(position, 0, { option: choices[0] })
      const options = orderedChoices.map(({ option }) => option)
      const optionReasons = orderedChoices.map(({ reason }) => reason)
      return { id: `term-${id}-${topic.id}-${slot + 1}`, conceptId, prompt, options, correctIndex: position, steps, visual, optionReasons }
    })
  }).flat()
  return { id, number: roundIndex + 1, questions }
})

export interface FinalExamQuestion {
  id: string
  conceptId: string
  relatedConceptIds?: readonly string[]
  prompt: string
  options: readonly string[]
  correctIndex: number
  steps: ExamItem[3]
  visual?: ExamItem[4]
  table?: ExerciseTable
  solutionTable?: ExerciseTable
  optionReasons: readonly (string | undefined)[]
}

export type FinalExamRound = {
  id: string
  questions: readonly FinalExamQuestion[]
} & ({ number: number; title?: never } | { title: string; number?: never })

export const finalExamTablePractice = {
  id: 'table-practice',
  title: '표 읽기 연습',
  questions: hdfsTableQuestions.flatMap((question, index) => [question, mapReduceTableQuestions[index]])
    .map(({ id, choices, ...question }) => ({
      ...question,
      id: `term-table-${id}`,
      options: choices.map(({ text }) => text),
      optionReasons: choices.map(({ reason }) => reason),
    })),
} satisfies FinalExamRound

export const finalExamNewScope = {
  id: 'new-scope-20',
  title: '새 범위 집중 모의고사',
  questions: [
    ...focus20Eda,
    ...focus20Hadoop.flatMap((question, index) => [question, focus20MapReduce[index]]),
  ],
} satisfies FinalExamRound

export const finalExamFocusedRounds = [focus20Round2, focus20Round3, focus20Round4].map((questions, index) => {
  const number = index + 2
  return { id: `new-scope-20-${number}`, title: `새 범위 집중 모의고사 ${number}회`, questions }
}) satisfies readonly FinalExamRound[]

export const finalExamCommandPractice = {
  id: 'command-practice',
  title: 'HDFS·Streaming 명령어 연습',
  questions: commandPractice,
} satisfies FinalExamRound

export const finalExamSets: readonly FinalExamRound[] = [
  ...finalExamRounds, finalExamTablePractice, finalExamNewScope, ...finalExamFocusedRounds, finalExamCommandPractice,
]
