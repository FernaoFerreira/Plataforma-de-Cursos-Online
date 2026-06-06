import React, { useEffect, useState } from 'react'
import api from '../services/api'

export default function Usuarios() {
  const [users, setUsers] = useState([])
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    try {
      const res = await api.get('/users')
      setUsers(res.data)
    } catch (err) {
      console.error('Erro carregando usuários', err)
    }
  }

  function validarEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return re.test(String(email).toLowerCase())
  }

  async function salvar(e) {
    e.preventDefault()
    if (!nome.trim()) { setErro('Nome é obrigatório'); return }
    if (!validarEmail(email)) { setErro('E-mail inválido'); return }
    if (senha.length < 6) { setErro('Senha deve ter ao menos 6 caracteres'); return }

    // checar e-mail duplicado localmente (JSON Server não tem unique constraint)
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      setErro('Já existe um usuário com este e-mail')
      return
    }

    try {
      const payload = { nomeCompleto: nome, email, senha }
      const res = await api.post('/users', payload)
      setUsers(prev => [...prev, res.data])
      setNome('')
      setEmail('')
      setSenha('')
      setErro('')
    } catch (err) {
      console.error('Erro ao salvar usuário', err)
      setErro('Erro ao salvar usuário')
    }
  }

  async function excluir(id) {
    if (!confirm('Excluir este usuário?')) return
    try {
      await api.delete(`/users/${id}`)
      setUsers(prev => prev.filter(u => u.id !== id))
    } catch (err) {
      console.error('Erro ao excluir usuário', err)
    }
  }

  return (
    <div>
      <h2 className="mb-4">Usuários</h2>

      <form className="row g-2 align-items-end mb-3" onSubmit={salvar}>
        <div className="col-md-4">
          <label className="form-label">Nome completo</label>
          <input className="form-control" value={nome} onChange={e => setNome(e.target.value)} />
        </div>
        <div className="col-md-4">
          <label className="form-label">E-mail</label>
          <input className="form-control" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="col-md-3">
          <label className="form-label">Senha</label>
          <input className="form-control" type="password" value={senha} onChange={e => setSenha(e.target.value)} />
        </div>
        <div className="col-md-1">
          <button className="btn btn-primary w-100" type="submit">Salvar</button>
        </div>
        {erro && <div className="col-12"><div className="text-danger">{erro}</div></div>}
      </form>

      <div className="table-responsive">
        <table className="table table-sm table-hover">
          <thead className="table-light">
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Data</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && <tr><td colSpan="4" className="text-center text-muted">Nenhum usuário cadastrado.</td></tr>}
            {users.map(u => (
              <tr key={u.id}>
                <td><strong>{u.nomeCompleto}</strong></td>
                <td>{u.email}</td>
                <td>{u.dataCadastro || '—'}</td>
                <td><button className="btn btn-danger btn-sm" onClick={() => excluir(u.id)}>🗑 Excluir</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
