import { useEffect, useMemo } from 'react'

interface WakeLockSentinelLike {
  release: () => Promise<void>
  addEventListener: (type: 'release', listener: () => void) => void
}

interface WakeLockNavigator {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>
  }
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false
  }
  if (window.matchMedia?.('(display-mode: standalone)').matches) {
    return true
  }
  return Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
}

// Keeps the phone screen awake while the installed PWA is on screen; the lock is
// dropped when the app is hidden and re-acquired when the user comes back.
export function useScreenWakeLock(): void {
  const enabled = useMemo(() => isStandalonePwa(), [])

  useEffect(() => {
    if (!enabled) {
      return
    }
    const wakeLock = (navigator as Navigator & WakeLockNavigator).wakeLock
    if (!wakeLock) {
      return
    }

    let cancelled = false
    let sentinel: WakeLockSentinelLike | null = null

    const acquire = async () => {
      if (cancelled || document.visibilityState !== 'visible') {
        return
      }
      try {
        sentinel = await wakeLock.request('screen')
        sentinel.addEventListener('release', () => {
          sentinel = null
        })
      } catch {
        // Battery saver or unsupported mode may deny the lock; nothing to do.
      }
    }

    void acquire()
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void acquire()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisibilityChange)
      void sentinel?.release().catch(() => {})
      sentinel = null
    }
  }, [enabled])
}
