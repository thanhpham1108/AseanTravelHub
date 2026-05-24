import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './assets/index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1E293B',
            color: '#F8FAFC',
            borderRadius: '8px',
          },
          success: { iconTheme: { primary: '#16A34A', secondary: '#F8FAFC' } },
          error:   { iconTheme: { primary: '#DC2626', secondary: '#F8FAFC' } },
        }}
      />
    </BrowserRouter>
  </StrictMode>,
)
