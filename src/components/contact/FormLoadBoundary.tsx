import { Component, type ReactNode } from 'react'

type Props = {
  /** Rendered instead of the children after a render or chunk-loading error. */
  fallback: ReactNode
  children: ReactNode
}

type State = { failed: boolean }

/**
 * Error boundary around the lazy contact form: if its chunk cannot be fetched
 * (offline, a deploy replaced the hashed file), only the form slot falls back,
 * instead of the whole page unmounting. React still has no hook for this.
 */
export class FormLoadBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
