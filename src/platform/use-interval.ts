import { useEffect, useRef } from 'react'

export function useInterval(tick: () => void, delayMs: number | null): void {
  const latestRef = useRef(tick)
  useEffect(() => {
    latestRef.current = tick
  })
  useEffect(() => {
    if (delayMs === null) return
    const timerRef = setInterval(() => {
      latestRef.current()
    }, delayMs)
    return () => {
      clearInterval(timerRef)
    }
  }, [delayMs])
}
