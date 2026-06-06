import React, { useEffect, useState } from 'react'
import api from '../services/api'
import SectionHeader from '../components/SectionHeader'

export default function Categorias() {
  const [categories, setCategories] = useState([])
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [erro, setErro] = useState('')

  useEffect(() => {
    load()
  }, [])

  async function load() {
    try {
      const res = await api.get('/categories')
      setCategories(res.data)
    } catch (err) {
      console.error('Falha ao carregar categorias', err)
    }
  }

  async function salvar(e) {
    e.preventDefault()
    if (!nome.trim()) {
      setErro('O nome da categoria é obrigatório')
      return
    }
    try {
      const res = await api.post('/categories', { nome, descricao })
      setCategories(prev => [...prev, res.data])
      setNome('')
      setDescricao('')
      setErro('')
    } catch (err) {
      console.error('Erro ao salvar categoria', err)
      setErro('Erro ao salvar categoria')
    }
  }

  async function excluir(id) {
    if (!confirm('Excluir esta categoria?')) return
    try {
      await api.delete(`/categories/${id}`)
      setCategories(prev => prev.filter(c => c.id !== id))
    } catch (err) {
      console.error('Erro ao excluir', err)
    }
  }

  return (
    <div>
      <SectionHeader title="Categorias" subtitle="Gerencie categorias de cursos" />

      <form className="row g-2 align-items-end mb-3" onSubmit={salvar}>
        <div className="col-md-4">
          <label className="form-label">Nome</label>
          <input className="form-control" value={nome} onChange={e => setNome(e.target.value)} />
        </div>
        <div className="col-md-6">
          <label className="form-label">Descrição</label>
          <input className="form-control" value={descricao} onChange={e => setDescricao(e.target.value)} />
        </div>
        <div className="col-md-2">
          <button className="btn btn-primary w-100" type="submit">Salvar</button>
        </div>
        {erro && <div className="col-12"><div className="text-danger">{erro}</div></div>}
      </form>

      <div className="table-responsive">
        <table className="table table-sm table-hover">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>Descrição</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 && (
              <tr><td colSpan="4" className="text-center text-muted">Nenhuma categoria cadastrada.</td></tr>
            )}
            {categories.map(c => (
              <tr key={c.id}>
                <td><small className="text-muted">{String(c.id).substring(0,8)}</small></td>
                <td><strong>{c.nome}</strong></td>
                <td>{c.descricao || '—'}</td>
                <td>
                  <button className="btn btn-danger btn-sm" onClick={() => excluir(c.id)}>🗑 Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
