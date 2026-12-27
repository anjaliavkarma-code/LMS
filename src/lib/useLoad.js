import { useEffect, useState } from 'react'

// Runs an async loader and returns { data, error, setData }.
export function useLoad(loader, deps) {
  const [state, setState] = useState({ data: undefined, error: null })

  useEffect(() => {
    let live = true
    setState({ data: undefined, error: null })
    loader().then(
      (data) => live && setState({ data, error: null }),
      (error) => live && setState({ data: undefined, error }),
    )
    return () => { live = false }
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps

  return { ...state, setData: (data) => setState({ data, error: null }) }
}
