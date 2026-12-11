import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AppErrorBoundary from './components/common/AppErrorBoundary.jsx'
import { reloadOnceForChunkError } from './utils/lazyWithRetry.js'

// Recover automatically when a new Vercel deployment replaces hashed JS/CSS chunks
window.addEventListener('vite:preloadError', (event) => {
  if (reloadOnceForChunkError()) {
    event.preventDefault()
  }
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
)

// Fade out the HTML splash once React has painted its first frame.
const splash = document.getElementById('lw-splash')
if (splash) {
  requestAnimationFrame(() => {
    splash.classList.add('is-done')
    setTimeout(() => splash.remove(), 500)
  })
}
