import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  configureMotion,
  MOTION_REDUCED,
  motionTier,
  type MotionTier,
} from '@/lib/motion'

type MotionState = {
  /** The user asked the OS for less motion: every reveal is skipped, content shows as-is. */
  reduced: boolean
  /** Viewport class, so sections can drop parallax on phones without a second listener. */
  tier: MotionTier
}

const MotionContext = createContext<MotionState>({ reduced: false, tier: 'desktop' })

export function AnimationProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(false)
  const [tier, setTier] = useState<MotionTier>('desktop')

  useEffect(() => {
    configureMotion()

    const media = window.matchMedia(MOTION_REDUCED)
    const sync = () => {
      setReduced(media.matches)
      setTier(motionTier())
    }
    sync()
    media.addEventListener('change', sync)
    window.addEventListener('resize', sync)
    return () => {
      media.removeEventListener('change', sync)
      window.removeEventListener('resize', sync)
    }
  }, [])

  const value = useMemo(() => ({ reduced, tier }), [reduced, tier])

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
}

export function useMotionState() {
  return useContext(MotionContext)
}
