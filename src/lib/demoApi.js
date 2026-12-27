// Demo backend: everything lives in localStorage. No passwords are checked or stored.
import { seedCourses } from './seed'

const KEY = 'lms-demo-v1'
const fresh = () => ({
  users: [
    { uid: 'demo-student', name: 'Demo Student', email: 'student@demo.com', role: 'student' },
    { uid: 'demo-instructor', name: 'Demo Instructor', email: 'instructor@demo.com', role: 'instructor' },
  ],
  session: null,
  courses: seedCourses,
  progress: {},
})

const read = () => JSON.parse(localStorage.getItem(KEY)) || fresh()
const write = (db) => localStorage.setItem(KEY, JSON.stringify(db))
let listener = () => {}

const setSession = (db, user) => {
  db.session = user.uid
  write(db)
  listener(user)
}

export const demoApi = {
  onAuthChange(cb) {
    listener = cb
    const db = read()
    cb(db.users.find((u) => u.uid === db.session) || null)
    return () => {}
  },
  async register({ name, email, role }) {
    const db = read()
    if (db.users.some((u) => u.email === email)) throw new Error('That email is already registered.')
    const user = { uid: crypto.randomUUID(), name, email, role }
    db.users.push(user)
    setSession(db, user)
  },
  async login({ email }) {
    const db = read()
    const user = db.users.find((u) => u.email === email)
    if (!user) throw new Error('No demo account with that email.')
    setSession(db, user)
  },
  async logout() {
    write({ ...read(), session: null })
    listener(null)
  },

  async listCourses() {
    return read().courses
  },
  async getCourse(id) {
    return read().courses.find((c) => c.id === id) || null
  },
  async saveCourse(course) {
    const db = read()
    const id = course.id || crypto.randomUUID()
    const next = { ...course, id }
    const i = db.courses.findIndex((c) => c.id === id)
    if (i >= 0) db.courses[i] = next
    else db.courses.push(next)
    write(db)
    return id
  },
  async deleteCourse(id) {
    const db = read()
    db.courses = db.courses.filter((c) => c.id !== id)
    write(db)
  },

  async getProgress(uid, courseId) {
    return read().progress[`${uid}_${courseId}`] || null
  },
  async listMyProgress(uid) {
    return Object.values(read().progress).filter((p) => p.uid === uid)
  },
  async listCourseProgress(courseId) {
    return Object.values(read().progress).filter((p) => p.courseId === courseId)
  },
  async saveProgress(p) {
    const db = read()
    db.progress[`${p.uid}_${p.courseId}`] = p
    write(db)
  },
}
