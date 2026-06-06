import React, { useEffect, useState } from 'react'
import api from '../services/api'

export default function Cursos() {
  const [courses, setCourses] = useState([])
  const [users, setUsers] = useState([])
  const [categories, setCategories] = useState([])

  const [titulo, setTitulo] = useState('')
  const [descricao, setDescricao] = useState('')
  const [instrutor, setInstrutor] = useState('')
  const [categoria, setCategoria] = useState('')
  const [nivel, setNivel] = useState('Iniciante')
  const [erro, setErro] = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    try {
      const [cRes, uRes, catRes] = await Promise.all([
        api.get('/courses'),
        api.get('/users'),
        api.get('/categories')
      ])
      setCourses(cRes.data)
      setUsers(uRes.data)
      setCategories(catRes.data)
    } catch (err) {
      console.error('Erro carregando dados', err)
    }
  }

  async function salvar(e) {
    e.preventDefault()
    if (!titulo.trim()) { setErro('Título obrigatório'); return }
    if (!instrutor) { setErro('Selecione um instrutor'); return }
    if (!categoria) { setErro('Selecione uma categoria'); return }

    try {
      const payload = { titulo, descricao, idInstrutor: instrutor, idCategoria: categoria, nivel, totalAulas: 0, totalHoras: 0 }
      const res = await api.post('/courses', payload)
      setCourses(prev => [...prev, res.data])
      setTitulo('')
      setDescricao('')
      setInstrutor('')
      setCategoria('')
      setNivel('Iniciante')
      setErro('')
    } catch (err) {
      console.error('Erro ao salvar curso', err)
      setErro('Erro ao salvar curso')
    }
  }

  async function excluir(id) {
    if (!confirm('Excluir este curso?')) return
    try {
      await api.delete(`/courses/${id}`)
      setCourses(prev => prev.filter(c => c.id !== id))
    } catch (err) {
      console.error('Erro ao excluir curso', err)
    }
  }

  return (
    <div>
      <h2 className="mb-4">Cursos</h2>

      <form className="row g-2 align-items-end mb-3" onSubmit={salvar}>
        <div className="col-md-3">
          <label className="form-label">Título</label>
          <input className="form-control" value={titulo} onChange={e => setTitulo(e.target.value)} />
        </div>
        <div className="col-md-3">
          <label className="form-label">Instrutor</label>
          <select className="form-select" value={instrutor} onChange={e => setInstrutor(e.target.value)}>
            <option value="">Selecione um instrutor...</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.nomeCompleto}</option>)}
          </select>
        </div>
        <div className="col-md-3">
          <label className="form-label">Categoria</label>
          <select className="form-select" value={categoria} onChange={e => setCategoria(e.target.value)}>
            <option value="">Selecione uma categoria...</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>
        <div className="col-md-2">
          <label className="form-label">Nível</label>
          <select className="form-select" value={nivel} onChange={e => setNivel(e.target.value)}>
            <option>Iniciante</option>
            <option>Intermediário</option>
            <option>Avançado</option>
          </select>
        </div>
        <div className="col-md-1">
          <button className="btn btn-primary w-100" type="submit">Salvar</button>
        </div>
        <div className="col-12">
          <label className="form-label">Descrição</label>
          <input className="form-control" value={descricao} onChange={e => setDescricao(e.target.value)} />
        </div>
        {erro && <div className="col-12"><div className="text-danger">{erro}</div></div>}
      </form>

      <div className="table-responsive">
        <table className="table table-sm table-hover">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Título</th>
              <th>Categoria</th>
              <th>Nível</th>
              <th>Instrutor</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 && <tr><td colSpan="6" className="text-center text-muted">Nenhum curso cadastrado.</td></tr>}
            {courses.map(c => (
              <tr key={c.id}>
                <td><small className="text-muted">{String(c.id).substring(0,8)}</small></td>
                <td><strong>{c.titulo}</strong></td>
                <td>{(categories.find(cat => cat.id === c.idCategoria) || {}).nome || '—'}</td>
                <td><span className={`badge ${c.nivel === 'Iniciante' ? 'bg-success' : c.nivel === 'Intermediário' ? 'bg-warning text-dark' : 'bg-danger'}`}>{c.nivel}</span></td>
                <td>{(users.find(u => u.id === c.idInstrutor) || {}).nomeCompleto || '—'}</td>
                <td><button className="btn btn-danger btn-sm" onClick={() => excluir(c.id)}>🗑</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
