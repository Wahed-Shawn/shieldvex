import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch(error, info) {
    console.error('ShieldVex UI rendering error:', error, info)
  }
  render() {
    if (this.state.hasError) {
      return <main className="fatal-error"><div className="fatal-card"><div className="fatal-mark">!</div><p className="fatal-kicker">SHIELDVEX · RECOVERY</p><h1>Something interrupted this view.</h1><p>The app caught a display error instead of leaving a blank screen. Reload ShieldVex and retry the analysis.</p><button onClick={() => window.location.reload()}>Reload dashboard</button></div></main>
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')).render(<React.StrictMode><AppErrorBoundary><App /></AppErrorBoundary></React.StrictMode>)
