import React from 'react'
import ReactDOM from 'react-dom/client'
import { Download } from 'lucide-react'
import App from './App'
import './index.css'

document.documentElement.style.setProperty(
  '--circuit-city-image',
  `url("${import.meta.env.BASE_URL}circuit-city.webp")`,
)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
    {import.meta.hot && (
      <a
        href="/exports/Nexo-Digital-Studio.zip"
        download="Nexo-Digital-Studio.zip"
        className="fixed bottom-4 left-4 z-30 inline-flex min-h-11 items-center gap-2 rounded-full border border-sky-300/50 bg-slate-950/95 px-4 text-sm font-semibold text-white shadow-lg hover:bg-blue-900"
      >
        <Download size={17} aria-hidden="true" />
        Download project ZIP
      </a>
    )}
  </React.StrictMode>,
)
