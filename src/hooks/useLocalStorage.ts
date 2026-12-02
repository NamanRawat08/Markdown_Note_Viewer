import { useCallback, useEffect, useState } from 'react'

function readValue<T>(key: string, fallback: T, isValid: (value: unknown) => value is T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    const parsed: unknown = JSON.parse(raw)
    return isValid(parsed) ? parsed : fallback
  } catch {
    // Storage can be unavailable (private mode, blocked cookies) or hold bad JSON.
    return fallback
  }
}

/**
 * Like useState, but the value is mirrored to localStorage under `key` so it
 * survives a reload. `isValid` guards against stale or tampered stored data.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  isValid: (value: unknown) => value is T,
): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => readValue(key, initialValue, isValid))

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Quota exceeded or storage blocked: keep working in memory.
    }
  }, [key, value])

  const update = useCallback((next: T) => setValue(next), [])
  return [value, update]
}

export const isString = (value: unknown): value is string => typeof value === 'string'
