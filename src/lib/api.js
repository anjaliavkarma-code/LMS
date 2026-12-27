// Picks Firebase when .env is filled in, otherwise a browser-only demo backend.
import { demoApi } from './demoApi'
import { createFirebaseApi } from './firebaseApi'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const isDemo = !config.apiKey
export const api = isDemo ? demoApi : createFirebaseApi(config)

export const progressId = (uid, courseId) => `${uid}_${courseId}`

export function percent(course, progress) {
  const total = course.lessons.length
  if (!total || !progress) return 0
  const done = course.lessons.filter((l) => progress.completed.includes(l.id)).length
  return Math.round((done / total) * 100)
}
