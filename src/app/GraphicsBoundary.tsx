import { Component, type ReactNode } from 'react'

interface GraphicsBoundaryProps {
  children: ReactNode
  onError: () => void
}

interface GraphicsBoundaryState {
  hasError: boolean
}

export class GraphicsBoundary extends Component<GraphicsBoundaryProps, GraphicsBoundaryState> {
  state: GraphicsBoundaryState = { hasError: false }

  static getDerivedStateFromError(): GraphicsBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(): void {
    this.props.onError()
  }

  render(): ReactNode {
    return this.state.hasError ? null : this.props.children
  }
}
