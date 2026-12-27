import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, percent } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useLoad } from '../lib/useLoad'
import { CourseCard, ProgressBar, Status } from '../components/ui'

export default function InstructorDashboard() {
  const user = useAuth()
  const [version, setVersion] = useState(0)
  const [actionError, setActionError] = useState('')
  const { data, error } = useLoad(async () => {
    const mine = (await api.listCourses()).filter((c) => c.instructorId === user.uid)
    return Promise.all(mine.map(async (course) => ({
      course,
      students: await api.listCourseProgress(course.id, user.uid),
    })))
  }, [user.uid, version])
  if (!data) return <Status error={error} />

  const remove = async (course) => {
    if (!window.confirm(`Delete "${course.title}"? This cannot be undone.`)) return
    try {
      await api.deleteCourse(course.id)
      setVersion(version + 1)
    } catch (err) {
      setActionError(err.message)
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Instructor dashboard</h1>
        <Link to="/instructor/new" className="btn">+ New course</Link>
      </div>
      <p className="text-slate-600">
        {data.length} courses · {data.reduce((n, x) => n + x.students.length, 0)} enrollments
      </p>
      {actionError && <p role="alert" className="text-sm text-red-600">{actionError}</p>}

      {data.length === 0 && <p className="card">Create your first course to get started.</p>}
      {data.map(({ course, students }) => (
        <div key={course.id} className="grid gap-4 lg:grid-cols-3">
          <CourseCard course={course}>
            <div className="flex gap-2">
              <Link to={`/instructor/edit/${course.id}`} className="btn">Edit</Link>
              <button className="btn-light text-red-600" onClick={() => remove(course)}>Delete</button>
            </div>
          </CourseCard>
          <div className="card overflow-x-auto lg:col-span-2">
            <h2 className="mb-2 font-semibold">Student progress</h2>
            {students.length === 0 ? <p className="text-sm text-slate-500">No students yet.</p> : (
              <table className="w-full text-left text-sm">
                <thead className="text-slate-500">
                  <tr><th className="py-1">Student</th><th className="w-1/2">Lessons</th><th>Best quiz</th></tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.uid} className="border-t border-slate-100">
                      <td className="py-2">{s.studentName}</td>
                      <td className="pr-4"><ProgressBar value={percent(course, s)} /></td>
                      <td>{s.quizScore === null ? '—' : `${s.quizScore}/${course.quiz.length}`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ))}
    </section>
  )
}
