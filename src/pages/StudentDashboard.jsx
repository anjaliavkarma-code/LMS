import { Link } from 'react-router-dom'
import { api, percent } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useLoad } from '../lib/useLoad'
import { CourseCard, ProgressBar, Status } from '../components/ui'

export default function StudentDashboard() {
  const user = useAuth()
  const { data, error } = useLoad(async () => {
    const [courses, progress] = await Promise.all([api.listCourses(), api.listMyProgress(user.uid)])
    return progress
      .map((p) => ({ p, course: courses.find((c) => c.id === p.courseId) }))
      .filter((x) => x.course)
  }, [user.uid])
  if (!data) return <Status error={error} />

  const completed = data.filter(({ course, p }) => percent(course, p) === 100).length
  const average = data.length
    ? Math.round(data.reduce((sum, { course, p }) => sum + percent(course, p), 0) / data.length)
    : 0

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {[['Enrolled courses', data.length], ['Completed', completed], ['Average progress', `${average}%`]].map(([label, value]) => (
          <div key={label} className="card">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {data.length === 0 ? (
        <p className="card">You have not enrolled yet. <Link className="text-indigo-700 underline" to="/courses">Browse courses</Link></p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map(({ course, p }) => (
            <CourseCard key={course.id} course={course}>
              <ProgressBar value={percent(course, p)} />
              <p className="text-sm text-slate-600">
                Quiz: {p.quizScore === null ? 'not taken' : `${p.quizScore}/${course.quiz.length}`}
              </p>
              <Link to={`/courses/${course.id}`} className="btn">Continue learning</Link>
            </CourseCard>
          ))}
        </div>
      )}
    </section>
  )
}
