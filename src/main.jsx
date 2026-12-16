import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const container = document.getElementById('root')
const tree = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Production hydrates the prerendered #root; the dev server serves an unrendered shell, so dev mounts.
if (import.meta.env.DEV) {
  createRoot(container).render(tree)
} else {
  hydrateRoot(container, tree)
}
