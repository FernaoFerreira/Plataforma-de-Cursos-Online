import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Categorias from './pages/Categorias'
import Cursos from './pages/Cursos'
import Usuarios from './pages/Usuarios'
import ModulosAulas from './pages/ModulosAulas'
import Matriculas from './pages/Matriculas'
import Financeiro from './pages/Financeiro'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <div>
      <Navbar />
      <main className="container mt-4">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/categorias" element={<Categorias />} />
          <Route path="/cursos" element={<Cursos />} />
          <Route path="/usuarios" element={<Usuarios />} />
          <Route path="/modulos" element={<ModulosAulas />} />
          <Route path="/matriculas" element={<Matriculas />} />
          <Route path="/financeiro" element={<Financeiro />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}
