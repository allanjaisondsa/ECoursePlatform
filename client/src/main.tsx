import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import UserContextProvider from './components/usercontext.tsx'

createRoot(document.getElementById('root')!).render(

  <UserContextProvider>
    <App />
  </UserContextProvider>
  ,
)
