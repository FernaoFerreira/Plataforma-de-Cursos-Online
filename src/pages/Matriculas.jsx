import React, { useEffect, useState } from 'react'
import api from '../services/api'

function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('pt-BR')
}

function gerarCodigo() {
  return 'CERT-' + Math.random().toString(36).substr(2, 9).toUpperCase()
}

export default function Matriculas() {
  const [users, setUsers] = useState([])
  const [courses, setCourses] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [certificates, setCertificates] = useState([])
  const [userId, setUserId] = useState('')
  const [courseId, setCourseId] = useState('')
  const [erro, setErro] = useState('')
  const [certErro, setCertErro] = useState('')
  const [certUsuario, setCertUsuario] = useState('')
  const [certCurso, setCertCurso] = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    try {
      const [uRes, cRes, eRes, certRes] = await Promise.all([
        api.get('/users'),
        api.get('/courses'),
        api.get('/enrollments'),
        api.get('/certificates')
      ])
      setUsers(uRes.data)
      setCourses(cRes.data)
      setEnrollments(eRes.data)
      setCertificates(certRes.data)
    } catch (err) {
      console.error('Erro ao carregar dados', err)
    }
  }

  async function salvarMatricula(e) {
    e.preventDefault()
    if (!userId) { setErro('Selecione um usuário'); return }
    if (!courseId) { setErro('Selecione um curso'); return }

    const existe = enrollments.some(e => String(e.userId) === String(userId) && String(e.courseId) === String(courseId))
    if (existe) { setErro('Este usuário já está matriculado neste curso'); return }

    try {
      const payload = { userId, courseId, dateEnrollment: new Date().toISOString(), dateCompletion: null }
      const res = await api.post('/enrollments', payload)
      setEnrollments(prev => [...prev, res.data])
      setUserId('')
      setCourseId('')
      setErro('')
    } catch (err) {
      console.error('Erro ao salvar matrícula', err)
      setErro('Erro ao salvar matrícula')
    }
  }

  async function concluirMatricula(id) {
    try {
      const dateCompletion = new Date().toISOString()
      await api.patch(`/enrollments/${id}`, { dateCompletion })
      setEnrollments(prev => prev.map(item => item.id === id ? { ...item, dateCompletion } : item))
    } catch (err) {
      console.error('Erro ao concluir matrícula', err)
    }
  }

  async function excluirMatricula(id) {
    if (!confirm('Excluir esta matrícula?')) return
    try {
      await api.delete(`/enrollments/${id}`)
      setEnrollments(prev => prev.filter(item => item.id !== id))
    } catch (err) {
      console.error('Erro ao excluir matrícula', err)
    }
  }

  async function emitirCertificado(e) {
    e.preventDefault()
    if (!certUsuario) { setCertErro('Selecione um usuário'); return }
    if (!certCurso) { setCertErro('Selecione um curso'); return }

    const matricula = enrollments.find(item => String(item.userId) === String(certUsuario) && String(item.courseId) === String(certCurso))
    if (!matricula) { setCertErro('Usuário precisa estar matriculado neste curso'); return }
    if (!matricula.dateCompletion) { setCertErro('Matrícula precisa estar concluída'); return }

    const jaTem = certificates.some(cert => String(cert.userId) === String(certUsuario) && String(cert.courseId) === String(certCurso))
    if (jaTem) { setCertErro('Certificado já emitido para este usuário e curso'); return }

    try {
      const payload = { userId: certUsuario, courseId: certCurso, code: gerarCodigo(), dateIssue: new Date().toISOString() }
      const res = await api.post('/certificates', payload)
      setCertificates(prev => [...prev, res.data])
      setCertUsuario('')
      setCertCurso('')
      setCertErro('')
    } catch (err) {
      console.error('Erro ao emitir certificado', err)
      setCertErro('Erro ao emitir certificado')
    }
  }

  const getUser = id => users.find(u => u.id === id)
  const getCourse = id => courses.find(c => c.id === id)

  return (
    <div>
      <h2 className="mb-4">Matrículas</h2>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="card p-3 mb-3">
            <h5>Nova Matrícula</h5>
            <form className="row g-2" onSubmit={salvarMatricula}>
              <div className="col-md-6">
                <label className="form-label">Usuário</label>
                <select className="form-select" value={userId} onChange={e => setUserId(e.target.value)}>
                  <option value="">Selecione um usuário...</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.nomeCompleto}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Curso</label>
                <select className="form-select" value={courseId} onChange={e => setCourseId(e.target.value)}>
                  <option value="">Selecione um curso...</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.titulo}</option>)}
                </select>
              </div>
              <div className="col-12">
                <button className="btn btn-primary" type="submit">Matricular</button>
              </div>
              {erro && <div className="col-12 text-danger">{erro}</div>}
            </form>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card p-3 mb-3">
            <h5>Emitir Certificado</h5>
            <form className="row g-2" onSubmit={emitirCertificado}>
              <div className="col-md-6">
                <label className="form-label">Usuário</label>
                <select className="form-select" value={certUsuario} onChange={e => setCertUsuario(e.target.value)}>
                  <option value="">Selecione um usuário...</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.nomeCompleto}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Curso</label>
                <select className="form-select" value={certCurso} onChange={e => setCertCurso(e.target.value)}>
                  <option value="">Selecione um curso...</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.titulo}</option>)}
                </select>
              </div>
              <div className="col-12">
                <button className="btn btn-success" type="submit">Emitir Certificado</button>
              </div>
              {certErro && <div className="col-12 text-danger">{certErro}</div>}
            </form>
          </div>
        </div>
      </div>

      <div className="table-responsive mb-4">
        <table className="table table-sm table-hover">
          <thead className="table-light">
            <tr>
              <th>Usuário</th>
              <th>Curso</th>
              <th>Data matrícula</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {enrollments.length === 0 && <tr><td colSpan="5" className="text-center text-muted">Nenhuma matrícula registrada.</td></tr>}
            {enrollments.map(item => (
              <tr key={item.id}>
                <td>{getUser(item.userId)?.nomeCompleto || '—'}</td>
                <td>{getCourse(item.courseId)?.titulo || '—'}</td>
                <td>{formatDate(item.dateEnrollment)}</td>
                <td>{item.dateCompletion ? <span className="badge bg-success">Concluído</span> : <span className="badge bg-secondary">Em andamento</span>}</td>
                <td>
                  {!item.dateCompletion && <button className="btn btn-sm btn-outline-success me-2" onClick={() => concluirMatricula(item.id)}>Concluir</button>}
                  <button className="btn btn-sm btn-outline-danger" onClick={() => excluirMatricula(item.id)}>🗑</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h4 className="mb-3">Certificados</h4>
      <div className="table-responsive">
        <table className="table table-sm table-hover">
          <thead className="table-light">
            <tr>
              <th>Usuário</th>
              <th>Curso</th>
              <th>Código</th>
              <th>Data de emissão</th>
            </tr>
          </thead>
          <tbody>
            {certificates.length === 0 && <tr><td colSpan="4" className="text-center text-muted">Nenhum certificado emitido.</td></tr>}
            {certificates.map(cert => (
              <tr key={cert.id}>
                <td>{getUser(cert.userId)?.nomeCompleto || '—'}</td>
                <td>{getCourse(cert.courseId)?.titulo || '—'}</td>
                <td><code>{cert.code}</code></td>
                <td>{formatDate(cert.dateIssue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
