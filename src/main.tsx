import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GoogleReCaptchaProvider
      reCaptchaKey="6Ld-7LQsAAAAAB9YapD0ISI8FX5rZJgx17W9S1Z7"
    >
      <App />
    </GoogleReCaptchaProvider>
  </StrictMode>,
)
