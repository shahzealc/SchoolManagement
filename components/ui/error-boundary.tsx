"use client"

import React from 'react'

type Props = {
  children: React.ReactNode
  onReset?: () => void
}

type State = {
  hasError: boolean
  error?: Error | null
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: any) {
    // Log to console — can be replaced with telemetry
    // eslint-disable-next-line no-console
    console.error('ErrorBoundary caught error:', error, info)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
    if (this.props.onReset) this.props.onReset()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 bg-white rounded shadow">
          <h3 className="text-lg font-medium text-red-600">Something went wrong</h3>
          <pre className="mt-2 text-xs text-gray-700 whitespace-pre-wrap">{this.state.error?.message}</pre>
          <div className="mt-4 flex justify-end">
            <button
              onClick={this.handleReset}
              className="px-3 py-1 bg-blue-600 text-white rounded"
            >
              Close
            </button>
          </div>
        </div>
      )
    }

    return this.props.children as React.ReactElement
  }
}

export default ErrorBoundary
