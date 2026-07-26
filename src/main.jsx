import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// mockBackend.js intercepts window.fetch and simulates every /api/* call
// using localStorage. It previously loaded unconditionally, which silently
// blocked ALL requests from ever reaching the real Goravel backend — even
// in production builds. It is now opt-in only, for offline UI work without
// a running backend: set VITE_USE_MOCK=true in frontend-web/.env(.local).
async function bootstrap() {
  if (import.meta.env.VITE_USE_MOCK === 'true') {
    await import('./mockBackend.js')
    console.warn('[mockBackend] Active — all /api/* calls are simulated locally, NOT hitting the real backend.')
  }

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

bootstrap()
