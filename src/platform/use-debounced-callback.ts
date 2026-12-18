import { useEffect, useRef } from 'react'

export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs: number
): (...args: Args) => void {
  const latestRef = useRef(callback)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => {
    latestRef.current = callback
  })
  useEffect(
    () => () => {
      clearTimeout(timerRef.current)
    },
    []
  )
  return (...args: Args): void => {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      latestRef.current(...args)
    }, delayMs)
  }
}
