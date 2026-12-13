import type { ExerciseTable } from '@/data/finalExam/tableExerciseTypes'

export function PromptTable({ caption, columns, rows }: ExerciseTable) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-white/15">
      <table className="w-full text-left text-sm tabular-nums">
        <caption className="px-3 py-2 text-left font-extrabold">{caption}</caption>
        <thead className="border-y border-slate-200 bg-slate-100 dark:border-white/15 dark:bg-slate-800">
          <tr>
            {columns.map((label) => <th key={label} scope="col" className="px-2 py-2 sm:px-3">{label}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-white/10">
          {rows.map(([label, ...cells], rowIndex) => (
            <tr key={rowIndex} className="even:bg-slate-50 dark:even:bg-white/[0.04]">
              <th scope="row" className="px-2 py-2 font-bold sm:px-3">{label}</th>
              {cells.map((cell, columnIndex) => <td key={columnIndex} className="px-2 py-2 sm:px-3">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
