import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="text-center mt-5">
      <h2>404 — Página não encontrada</h2>
      <p className="text-muted">A página que você procura não existe.</p>
      <Link className="btn btn-primary" to="/dashboard">Voltar ao Dashboard</Link>
    </div>
  )
}
