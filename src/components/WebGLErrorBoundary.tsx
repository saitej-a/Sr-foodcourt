import React from 'react'
import { Box } from 'lucide-react'

interface WebGLErrorBoundaryProps {
  fallbackTitle: string
  fallbackBody: string
  children: React.ReactNode
}

interface WebGLErrorBoundaryState {
  hasError: boolean
}

export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

export class WebGLErrorBoundary extends React.Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  constructor(props: WebGLErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-secondary/70 p-6 text-center">
          <div className="flex size-11 items-center justify-center rounded-full border border-border bg-card text-brass-deep">
            <Box className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="font-display text-sm font-bold text-foreground">
            {this.props.fallbackTitle}
          </p>
          <p className="max-w-[34ch] text-xs text-muted-foreground">
            {this.props.fallbackBody}
          </p>
        </div>
      )
    }

    return this.props.children
  }
}
