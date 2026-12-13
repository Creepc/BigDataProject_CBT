export interface ExerciseTable {
  caption: string
  columns: readonly string[]
  rows: readonly (readonly string[])[]
}

interface ExerciseChoice {
  text: string
  reason?: string
}

export interface TableExercise {
  id: string
  conceptId: string
  prompt: string
  table: ExerciseTable
  choices: readonly [ExerciseChoice, ExerciseChoice, ExerciseChoice, ExerciseChoice]
  correctIndex: 0 | 1 | 2 | 3
  steps: readonly [string, string, ...string[]]
}
