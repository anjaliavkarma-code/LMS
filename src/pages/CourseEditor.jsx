import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useLoad } from '../lib/useLoad'
import { Status } from '../components/ui'

const blankQuestion = () => ({ text: '', options: ['', '', '', ''], answer: 0 })
const blankLesson = () => ({ id: crypto.randomUUID(), title: '', videoUrl: '' })

export default function CourseEditor() {
  const { id } = useParams()
  const user = useAuth()
  const { data, error } = useLoad(async () => {
    if (!id) {
      return {
        title: '', category: '', description: '', lessons: [blankLesson()], quiz: [],
        instructorId: user.uid, instructorName: user.name,
      }
    }
    const course = await api.getCourse(id)
    if (course?.instructorId !== user.uid) throw new Error('You can only edit your own courses.')
    return course
  }, [id])
  if (!data) return <Status error={error} />
  return <Form initial={data} />
}

function Form({ initial }) {
  const [course, setCourse] = useState(initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  const field = (key) => ({ value: course[key], required: true, onChange: (e) => setCourse({ ...course, [key]: e.target.value }) })
  const update = (list, i, changes) =>
    setCourse({ ...course, [list]: course[list].map((item, n) => (n === i ? { ...item, ...changes } : item)) })
  const remove = (list, i) => setCourse({ ...course, [list]: course[list].filter((_, n) => n !== i) })
  const add = (list, item) => setCourse({ ...course, [list]: [...course[list], item] })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await api.saveCourse(course)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-2xl font-bold">{course.id ? 'Edit course' : 'New course'}</h1>
      <div className="card space-y-3">
        <input className="input" placeholder="Title" aria-label="Title" {...field('title')} />
        <input className="input" placeholder="Category" aria-label="Category" {...field('category')} />
        <textarea className="input" rows={3} placeholder="Description" aria-label="Description" {...field('description')} />
      </div>

      <h2 className="text-lg font-semibold">Lessons</h2>
      {course.lessons.map((l, i) => (
        <div key={l.id} className="card space-y-2">
          <input className="input" placeholder={`Lesson ${i + 1} title`} value={l.title} required
            onChange={(e) => update('lessons', i, { title: e.target.value })} />
          <input className="input" type="url" placeholder="YouTube link or .mp4 URL" value={l.videoUrl} required
            onChange={(e) => update('lessons', i, { videoUrl: e.target.value })} />
          {course.lessons.length > 1 && (
            <button type="button" className="text-sm text-red-600" onClick={() => remove('lessons', i)}>Remove lesson</button>
          )}
        </div>
      ))}
      <button type="button" className="btn-light" onClick={() => add('lessons', blankLesson())}>+ Add lesson</button>

      <h2 className="text-lg font-semibold">Quiz</h2>
      {course.quiz.map((q, i) => (
        <div key={i} className="card space-y-2">
          <input className="input" placeholder={`Question ${i + 1}`} value={q.text} required
            onChange={(e) => update('quiz', i, { text: e.target.value })} />
          <p className="text-xs text-slate-500">Select the radio button next to the correct answer.</p>
          {q.options.map((option, j) => (
            <div key={j} className="flex items-center gap-2">
              <input type="radio" name={`answer${i}`} aria-label={`Option ${j + 1} is correct`}
                checked={q.answer === j} onChange={() => update('quiz', i, { answer: j })} />
              <input className="input" placeholder={`Option ${j + 1}`} value={option} required
                onChange={(e) => update('quiz', i, { options: q.options.map((o, k) => (k === j ? e.target.value : o)) })} />
            </div>
          ))}
          <button type="button" className="text-sm text-red-600" onClick={() => remove('quiz', i)}>Remove question</button>
        </div>
      ))}
      <button type="button" className="btn-light" onClick={() => add('quiz', blankQuestion())}>+ Add question</button>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div><button className="btn" disabled={busy}>Save course</button></div>
    </form>
  )
}
