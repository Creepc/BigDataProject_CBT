import { BookOpen } from 'lucide-react'

export function FinalExamPage() {
  return (
    <div className="animate-enter">
      <header className="mb-7">
        <p className="eyebrow mb-2">빅데이터 프로젝트</p>
        <h1 className="page-title">기말고사</h1>
      </header>

      <section className="surface max-w-3xl p-6 sm:p-8" aria-labelledby="final-exam-materials">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-cobalt dark:bg-blue-500/10 dark:text-blue-300">
          <BookOpen size={21} aria-hidden="true" />
        </div>
        <h2 id="final-exam-materials" className="section-title">시험 범위와 학습 자료</h2>
        <p className="mt-2 text-base leading-7 text-slate-600 dark:text-slate-300">
          기말고사 범위와 강의자료가 준비되면 이곳에서 학습을 시작할 수 있어요.
        </p>
      </section>
    </div>
  )
}
