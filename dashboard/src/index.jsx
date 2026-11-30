import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router' // proveedor de rutas basado en la URL del navegador
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthProvider' // proveedor de la sesión

// Se monta la app en el <div id="root"> de index.html
createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter habilita el ruteo en toda la app (Routes, NavLink, useParams, etc.) */}
    <BrowserRouter>
      {/* AuthProvider va dentro del router y envuelve a App para que toda la app acceda a la sesión */}
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
