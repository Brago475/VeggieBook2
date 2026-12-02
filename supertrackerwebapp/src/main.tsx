import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from '@web/components/common/ErrorBoundary'
import { LanguageProvider } from '@web/i18n/LanguageProvider'
import { App } from './App'
import '@web/styles/tokens.css'
import '@web/styles/base.css'
import '@web/styles/components.css'
import '@web/styles/auth.css'
import '@web/styles/auth-extras.css'

// Same providers as the VeggieBook2 site, so shared screens find their
// language and crash screen. Shared styles load in VB2 cascade order.

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </LanguageProvider>
  </StrictMode>,
)