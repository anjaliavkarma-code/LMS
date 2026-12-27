import { useState } from 'react'

export default function Quiz({ questions, best, onSubmit }) {
  const [picks, setPicks] = useState({})
  const [score, setScore] = useState(null)
  const done = score !== null

  const submit = (e) => {
    e.preventDefault()
    const result = questions.filter((q, i) => picks[i] === q.answer).length
    setScore(result)
    onSubmit(result)
  }

  return (
    <form onSubmit={submit} className="card space-y-5">
      <div className="flex justify-between">
        <h2 className="text-lg font-semibold">Quiz</h2>
        {best !== null && <span className="text-sm text-slate-500">Best: {best}/{questions.length}</span>}
      </div>

      {questions.map((q, i) => (
        <fieldset key={i} className="space-y-2">
          <legend className="font-medium">{i + 1}. {q.text}</legend>
          {q.options.map((option, j) => {
            const mark = !done ? 'border-slate-200'
              : j === q.answer ? 'border-emerald-500 bg-emerald-50'
              : picks[i] === j ? 'border-red-400 bg-red-50' : 'border-slate-200'
            return (
              <label key={j} className={`flex gap-2 rounded-lg border p-2 text-sm ${mark}`}>
                <input type="radio" name={`q${i}`} checked={picks[i] === j} disabled={done}
                  onChange={() => setPicks({ ...picks, [i]: j })} />
                {option}
              </label>
            )
          })}
        </fieldset>
      ))}

      {done ? (
        <div className="flex items-center gap-4">
          <p className="font-semibold">You scored {score}/{questions.length}</p>
          <button type="button" className="btn-light" onClick={() => { setPicks({}); setScore(null) }}>Try again</button>
        </div>
      ) : (
        <button className="btn" disabled={Object.keys(picks).length < questions.length}>Submit answers</button>
      )}
    </form>
  )
}
