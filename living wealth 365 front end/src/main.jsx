import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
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
