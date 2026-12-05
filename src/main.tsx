import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap'
import './style.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App';
import { ToastProvider } from './components/Toast'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient()

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
)
