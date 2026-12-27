import { initializeApp } from 'firebase/app'
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signOut, updateProfile,
} from 'firebase/auth'
import {
  getFirestore, doc, getDoc, getDocs, setDoc, addDoc, deleteDoc,
  collection, query, where,
} from 'firebase/firestore'

const rows = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }))

export function createFirebaseApi(config) {
  const app = initializeApp(config)
  const auth = getAuth(app)
  const db = getFirestore(app)
  let listener = () => {}
  let registering = false

  const loadUser = async (fbUser) => {
    if (!fbUser) return null
    const snap = await getDoc(doc(db, 'users', fbUser.uid))
    return snap.exists() ? { uid: fbUser.uid, ...snap.data() } : null
  }

  return {
    onAuthChange(cb) {
      listener = cb
      return onAuthStateChanged(auth, async (u) => {
        // During sign-up the profile doc does not exist yet; register() reports it.
        if (!registering) cb(await loadUser(u))
      })
    },
    async register({ name, email, password, role }) {
      registering = true
      try {
        const { user } = await createUserWithEmailAndPassword(auth, email, password)
        await updateProfile(user, { displayName: name })
        await setDoc(doc(db, 'users', user.uid), { name, email, role })
        listener({ uid: user.uid, name, email, role })
      } finally {
        registering = false
      }
    },
    login: ({ email, password }) => signInWithEmailAndPassword(auth, email, password),
    logout: () => signOut(auth),

    async listCourses() {
      return rows(await getDocs(collection(db, 'courses')))
    },
    async getCourse(id) {
      const snap = await getDoc(doc(db, 'courses', id))
      return snap.exists() ? { id: snap.id, ...snap.data() } : null
    },
    async saveCourse({ id, ...data }) {
      if (id) {
        await setDoc(doc(db, 'courses', id), data)
        return id
      }
      return (await addDoc(collection(db, 'courses'), data)).id
    },
    deleteCourse: (id) => deleteDoc(doc(db, 'courses', id)),

    async getProgress(uid, courseId) {
      const snap = await getDoc(doc(db, 'progress', `${uid}_${courseId}`))
      return snap.exists() ? snap.data() : null
    },
    async listMyProgress(uid) {
      return rows(await getDocs(query(collection(db, 'progress'), where('uid', '==', uid))))
    },
    async listCourseProgress(courseId, instructorId) {
      // Both filters are required so the security rules can allow the query.
      const q = query(
        collection(db, 'progress'),
        where('courseId', '==', courseId),
        where('instructorId', '==', instructorId),
      )
      return rows(await getDocs(q))
    },
    saveProgress: ({ id, ...p }) => setDoc(doc(db, 'progress', `${p.uid}_${p.courseId}`), p),
  }
}
