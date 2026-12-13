import { foundationsTopic } from './foundations'
import { edaTopic } from './eda'
import { hadoopTopic } from './hadoop'
import { mapreduceTopic } from './mapreduce'

export const finalExamTopics = [foundationsTopic, edaTopic, hadoopTopic, mapreduceTopic]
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
    return finalExamTopics.map((_, offset) => {
      const topic = finalExamTopics[(firstTopic + offset) % finalExamTopics.length]
      const [conceptId, prompt, choices, steps, visual] = topic.rounds[roundIndex][slot]
      const position = positions[slot * finalExamTopics.length + offset]
      const questionsDistractors = choices.slice(1)
      const rotation = (roundIndex + offset + slot) % questionsDistractors.length
      const options = [...questionsDistractors.slice(rotation), ...questionsDistractors.slice(0, rotation)]
      options.splice(position, 0, choices[0])
      return { id: `term-${id}-${topic.id}-${slot + 1}`, conceptId, prompt, options, correctIndex: position, steps, visual }
    })
  }).flat()
  return { id, number: roundIndex + 1, questions }
})

export type FinalExamRound = (typeof finalExamRounds)[number]
export type FinalExamQuestion = FinalExamRound['questions'][number]
