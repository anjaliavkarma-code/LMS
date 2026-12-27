import { Link } from 'react-router-dom'

export function Status({ error }) {
  if (error) return <p className="card text-red-600">Something went wrong: {error.message}</p>
  return <p className="text-slate-500">Loading…</p>
}

export function ProgressBar({ value }) {
  return (
    <div className="flex items-center gap-3">
      <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}
        className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${value}%` }} />
      </div>
      <span className="w-10 text-right text-sm text-slate-600">{value}%</span>
    </div>
  )
}

export function CourseCard({ course, children }) {
  return (
    <article className="card flex flex-col gap-3">
      <span className="w-fit rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">{course.category}</span>
      <Link to={`/courses/${course.id}`} className="text-lg font-semibold hover:text-indigo-700">{course.title}</Link>
      <p className="flex-1 text-sm text-slate-600">{course.description}</p>
      <p className="text-xs text-slate-500">
        {course.instructorName} · {course.lessons.length} lessons · {course.quiz.length} quiz questions
      </p>
      {children}
    </article>
  )
}
