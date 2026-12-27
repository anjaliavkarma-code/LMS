# LearnHub: Learning Management System

React, Firebase (Auth + Firestore) and Tailwind CSS.

## Features
- Student dashboard: enrolled courses, progress, best quiz scores
- Instructor dashboard: create, edit and delete courses; see each student's progress
- Course list with search and category filter
- Video player for YouTube links and mp4 files
- Lesson progress tracking and multiple-choice quizzes

## Run it (demo mode, no setup)
Needs Node.js 20.19+ or 22.12+.

    npm install
    npm run dev

Open the printed URL and pick "Try as student" or "Try as instructor".

## Connect Firebase
1. Create a project at https://console.firebase.google.com
2. Authentication > Sign-in method > enable Email/Password
3. Firestore Database > Create database (production mode)
4. Firestore > Rules: paste `firestore.rules` and Publish
5. Project settings > add a Web app, copy its values into `.env` (see `.env.example`)
6. Restart `npm run dev`

A new Firebase project has no courses. Sign up as an instructor and create one.

## Deploy
- Vercel: import the GitHub repo and add the four `VITE_FIREBASE_*` variables.
- Firebase Hosting: `npm run build`, then `npx firebase-tools deploy`.

## Structure
    src/lib/         data layer (Firebase and demo), auth context
    src/pages/       login, courses, course player, dashboards, editor
    src/components/  video player, quiz, progress bar, course card

## Known limits
- Anyone can sign up as an instructor. For real use, approve instructors by hand.
- Quizzes are graded in the browser, so a determined student can read the answers or edit scores.
  Grade in a Cloud Function if scores matter.
- YouTube lessons use the "Mark complete" button; mp4 lessons also complete when the video ends.
- Deleting a course leaves its progress records in Firestore.
- The sample videos are a short placeholder clip.
