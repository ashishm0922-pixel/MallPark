// ============================================================================
// main.jsx
// ----------------------------------------------------------------------------
// The true entry point of the app — this is the file Vite loads first (see
// index.html's <script type="module" src="/src/main.jsx">). It finds the
// #root DOM node, sets up React's rendering root, and mounts the app tree:
// StrictMode (React's dev-time extra checks) wrapping BrowserRouter (client-
// side routing, so URLs like /app/dashboard work without a page reload)
// wrapping AppProviders (all 6 context providers — see app/AppProviders.jsx)
// wrapping App (the actual route definitions — see App.jsx).
//
// WHERE IT'S USED: this file isn't imported anywhere else — it's the root,
// referenced only by index.html.
// ============================================================================

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
// Bootstrap CSS framework — loaded FIRST so it establishes the base grid/utility/component
// styles for the whole app; index.css (our own tokens + brand-color overrides + anything not
// yet ported to pure Bootstrap markup) loads AFTER it, so our rules win the cascade where we
// still need them. bootstrap.bundle.js brings Popper + Bootstrap's own JS (dropdowns, collapse,
// offcanvas triggers, tooltips) so data-bs-* attributes work without any extra wiring.
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './index.css'
import App from './App.jsx'
import { AppProviders } from './app/AppProviders.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter enables client-side routing (App.jsx's <Routes>) using the browser's History API. */}
    <BrowserRouter>
      {/* AppProviders mounts every context (auth, theme, notifications, parking, simulation, UI) above the whole app. */}
      <AppProviders>
        <App />
      </AppProviders>
    </BrowserRouter>
  </StrictMode>,
)
