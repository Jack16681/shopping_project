import React from 'react'
import Routes from './routes'
import ErrorBoundary from './ErrorBoundary'

import './index.css'

export default function App() {
  return (
    <ErrorBoundary>
      <Routes />
    </ErrorBoundary>
  )
}