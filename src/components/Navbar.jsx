import React from 'react'
import { Link, NavLink } from 'react-router-dom'

export default function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold" to="/dashboard">🎓 EduPlataforma</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navMenu">
          <ul className="navbar-nav ms-auto gap-1">
            <li className="nav-item"><NavLink className="nav-link" to="/dashboard">Dashboard</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/categorias">Categorias</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/cursos">Cursos</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/modulos">Módulos</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/usuarios">Usuários</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/matriculas">Matrículas</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/financeiro">Financeiro</NavLink></li>
          </ul>
        </div>
      </div>
    </nav>
  )
}
