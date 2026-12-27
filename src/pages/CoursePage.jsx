import { useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api, percent } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useLoad } from '../lib/useLoad'
import { ProgressBar, Status } from '../components/ui'
import VideoPlayer from '../components/VideoPlayer'
import Quiz from '../components/Quiz'

export default function CoursePage() {
  const { id } = useParams()
  const user = useAuth()
  const isStudent = user.role === 'student'
  const [current, setCurrent] = useState(0)
  const [saveError, setSaveError] = useState('')
  const latest = useRef(null) // newest progress, so quick saves do not overwrite each other

  const { data, error, setData } = useLoad(async () => {
    const course = await api.getCourse(id)
    const progress = course && isStudent ? await api.getProgress(user.uid, id) : null
    latest.current = progress
    return { course, progress }
  }, [id, user.uid])

  if (!data) return <Status error={error} />
  const { course, progress } = data
  if (!course) return <p className="card">Course not found.</p>

  const save = async (changes) => {
    const previous = latest.current
    const next = {
      uid: user.uid,
      studentName: user.name,
      courseId: course.id,
      instructorId: course.instructorId,
      completed: [],
      quizScore: null,
      ...previous,
      ...changes,
      updatedAt: Date.now(),
    }
    latest.current = next
    setData({ course, progress: next })
    setSaveError('')
    try {
      await api.saveProgress(next)
    } catch (err) {
      latest.current = previous
      setData({ course, progress: previous })
      setSaveError(`Could not save: ${err.message}`)
    }
  }

  const lesson = course.lessons[current]
  const enrolled = !!progress
  const canWatch = enrolled || !isStudent

  const toggle = (lessonId, done) => {
    const set = new Set(latest.current?.completed)
    if (done) set.add(lessonId)
    else set.delete(lessonId)
    save({ completed: [...set] })
  }

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">{course.title}</h1>
        <p className="text-slate-600">{course.description}</p>
        <p className="text-sm text-slate-500">By {course.instructorName}</p>
      </header>

      {saveError && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
      {enrolled && <ProgressBar value={percent(course, progress)} />}

      {!canWatch && (
        <div className="card space-y-3">
          <ul className="list-inside list-decimal text-sm">{course.lessons.map((l) => <li key={l.id}>{l.title}</li>)}</ul>
          <button className="btn" onClick={() => save({})}>Enroll for free</button>
        </div>
      )}

      {canWatch && lesson && (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            <VideoPlayer url={lesson.videoUrl} title={lesson.title}
              onWatched={() => enrolled && toggle(lesson.id, true)} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">{lesson.title}</h2>
              <div className="flex gap-2">
                {enrolled && (
                  <button className="btn-light" onClick={() => toggle(lesson.id, !progress.completed.includes(lesson.id))}>
                    {progress.completed.includes(lesson.id) ? '✓ Completed (undo)' : 'Mark complete'}
                  </button>
                )}
                <button className="btn" disabled={current >= course.lessons.length - 1} onClick={() => setCurrent(current + 1)}>
                  Next lesson
                </button>
              </div>
            </div>
          </div>

          <ol className="card h-fit space-y-1 p-2!">
            {course.lessons.map((l, i) => (
              <li key={l.id}>
                <button onClick={() => setCurrent(i)}
                  className={`flex w-full gap-2 rounded-lg p-2 text-left text-sm ${i === current ? 'bg-indigo-50 text-indigo-800' : 'hover:bg-slate-100'}`}>
                  <span className="w-5">{progress?.completed.includes(l.id) ? '✅' : i + 1}</span>
                  {l.title}
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}

      {enrolled && course.quiz.length > 0 && (
        <Quiz key={course.id} questions={course.quiz} best={progress.quizScore}
          onSubmit={(score) => save({ quizScore: Math.max(score, latest.current?.quizScore ?? 0) })} />
      )}
    </section>
  )
}
