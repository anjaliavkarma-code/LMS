import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useLoad } from '../lib/useLoad'
import { CourseCard, Status } from '../components/ui'

export default function Courses() {
  const { data, error } = useLoad(() => api.listCourses(), [])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  if (!data) return <Status error={error} />

  const categories = ['All', ...new Set(data.map((c) => c.category))]
  const shown = data.filter(
    (c) =>
      (category === 'All' || c.category === category) &&
      `${c.title} ${c.description}`.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-bold">All courses</h1>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input className="input" placeholder="Search courses" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input sm:w-56" aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      {shown.length === 0 && <p className="text-slate-500">No courses match.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => (
          <CourseCard key={c.id} course={c}>
            <Link to={`/courses/${c.id}`} className="btn">View course</Link>
          </CourseCard>
        ))}
      </div>
    </section>
  )
}
