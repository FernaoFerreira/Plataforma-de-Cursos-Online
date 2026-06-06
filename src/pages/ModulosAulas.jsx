import React, { useEffect, useState } from 'react'
import api from '../services/api'

export default function ModulosAulas() {
  const [courses, setCourses] = useState([])
  const [modules, setModules] = useState([])
  const [lessons, setLessons] = useState([])

  const [cursoSelecionado, setCursoSelecionado] = useState('')

  // form modulo
  const [tituloModulo, setTituloModulo] = useState('')
  const [ordemModulo, setOrdemModulo] = useState(1)
  const [erroModulo, setErroModulo] = useState('')

  // form aula
  const [idModuloAula, setIdModuloAula] = useState('')
  const [tituloAula, setTituloAula] = useState('')
  const [tipoConteudo, setTipoConteudo] = useState('Vídeo')
  const [urlAula, setUrlAula] = useState('')
  const [duracaoAula, setDuracaoAula] = useState('')
  const [ordemAula, setOrdemAula] = useState(1)
  const [erroAula, setErroAula] = useState('')

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    try {
      const [cRes, mRes, lRes] = await Promise.all([
        api.get('/courses'),
        api.get('/modules'),
        api.get('/lessons')
      ])
      setCourses(cRes.data)
      setModules(mRes.data)
      setLessons(lRes.data)
    } catch (err) {
      console.error('Erro ao carregar dados', err)
    }
  }

  function modulosDoCurso(idCurso) {
    return modules.filter(m => String(m.idCurso) === String(idCurso)).sort((a,b)=> (a.ordem||0)-(b.ordem||0))
  }

  function aulasDoModulo(idModulo) {
    return lessons.filter(a => String(a.idModulo) === String(idModulo)).sort((a,b)=> (a.ordem||0)-(b.ordem||0))
  }

  async function salvarModulo(e) {
    e.preventDefault()
    if (!cursoSelecionado) { setErroModulo('Selecione um curso'); return }
    if (!tituloModulo.trim()) { setErroModulo('Título obrigatório'); return }
    if (!ordemModulo || isNaN(ordemModulo) || ordemModulo < 1) { setErroModulo('Ordem inválida'); return }

    // checar ordem duplicada
    const dup = modules.some(m => String(m.idCurso) === String(cursoSelecionado) && Number(m.ordem) === Number(ordemModulo))
    if (dup) { setErroModulo('Já existe módulo com essa ordem neste curso'); return }

    try {
      const payload = { idCurso: cursoSelecionado, titulo: tituloModulo, ordem: Number(ordemModulo) }
      const res = await api.post('/modules', payload)
      setModules(prev => [...prev, res.data])
      setTituloModulo('')
      setOrdemModulo(1)
      setErroModulo('')
    } catch (err) {
      console.error('Erro ao salvar módulo', err)
      setErroModulo('Erro ao salvar módulo')
    }
  }

  async function salvarAula(e) {
    e.preventDefault()
    if (!idModuloAula) { setErroAula('Selecione um módulo'); return }
    if (!tituloAula.trim()) { setErroAula('Título obrigatório'); return }
    if (!ordemAula || isNaN(ordemAula) || ordemAula < 1) { setErroAula('Ordem inválida'); return }

    const dup = lessons.some(a => String(a.idModulo) === String(idModuloAula) && Number(a.ordem) === Number(ordemAula))
    if (dup) { setErroAula('Já existe aula com essa ordem neste módulo'); return }

    try {
      const payload = { idModulo: idModuloAula, titulo: tituloAula, tipoConteudo, urlConteudo: urlAula, duracaoMinutos: Number(duracaoAula)||0, ordem: Number(ordemAula) }
      const res = await api.post('/lessons', payload)
      setLessons(prev => [...prev, res.data])

      // atualizar totals do curso pai
      const modulo = modules.find(m => String(m.id) === String(idModuloAula))
      if (modulo) {
        const curso = courses.find(c => String(c.id) === String(modulo.idCurso))
        if (curso) {
          const novasAulas = (Number(curso.totalAulas||0) + 1)
          const novasHoras = parseFloat(((Number(curso.totalHoras||0) * 60 + (Number(duracaoAula)||0))/60).toFixed(2))
          await api.patch(`/courses/${curso.id}`, { totalAulas: novasAulas, totalHoras: novasHoras })
          // atualizar localmente
          setCourses(prev => prev.map(p => p.id === curso.id ? { ...p, totalAulas: novasAulas, totalHoras: novasHoras } : p))
        }
      }

      // limpar
      setIdModuloAula('')
      setTituloAula('')
      setTipoConteudo('Vídeo')
      setUrlAula('')
      setDuracaoAula('')
      setOrdemAula(1)
      setErroAula('')
    } catch (err) {
      console.error('Erro ao salvar aula', err)
      setErroAula('Erro ao salvar aula')
    }
  }

  async function excluirModulo(idModulo) {
    const temAulas = lessons.some(a => String(a.idModulo) === String(idModulo))
    if (temAulas) { alert('Não é possível excluir: este módulo tem aulas. Exclua as aulas primeiro!'); return }
    if (!confirm('Excluir este módulo?')) return
    try {
      await api.delete(`/modules/${idModulo}`)
      setModules(prev => prev.filter(m => m.id !== idModulo))
    } catch (err) {
      console.error('Erro ao excluir módulo', err)
    }
  }

  async function excluirAula(idAula) {
    if (!confirm('Excluir esta aula?')) return
    try {
      // antes de deletar, pegar aula para saber duracao e curso do modulo
      const aula = lessons.find(a => a.id === idAula)
      await api.delete(`/lessons/${idAula}`)
      setLessons(prev => prev.filter(a => a.id !== idAula))

      if (aula) {
        const modulo = modules.find(m => String(m.id) === String(aula.idModulo))
        if (modulo) {
          const curso = courses.find(c => String(c.id) === String(modulo.idCurso))
          if (curso) {
            const novasAulas = Math.max(0, Number(curso.totalAulas||0) - 1)
            const novasHoras = parseFloat(((Number(curso.totalHoras||0) * 60 - (Number(aula.duracaoMinutos)||0))/60).toFixed(2))
            await api.patch(`/courses/${curso.id}`, { totalAulas: novasAulas, totalHoras: novasHoras })
            setCourses(prev => prev.map(p => p.id === curso.id ? { ...p, totalAulas: novasAulas, totalHoras: novasHoras } : p))
          }
        }
      }
    } catch (err) {
      console.error('Erro ao excluir aula', err)
    }
  }

  return (
    <div>
      <h2 className="mb-4">Módulos e Aulas</h2>

      <div className="row">
        <div className="col-md-4 mb-3">
          <label className="form-label">Selecione um curso para visualizar</label>
          <select className="form-select" value={cursoSelecionado} onChange={e => setCursoSelecionado(e.target.value)}>
            <option value="">Selecione um curso...</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.titulo}</option>)}
          </select>
        </div>
      </div>

      <div className="row">
        <div className="col-md-6">
          <h5 className="mt-3">Adicionar Módulo</h5>
          <form className="row g-2" onSubmit={salvarModulo}>
            <div className="col-8">
              <input className="form-control" placeholder="Título do módulo" value={tituloModulo} onChange={e=>setTituloModulo(e.target.value)} />
            </div>
            <div className="col-2">
              <input className="form-control" type="number" min="1" value={ordemModulo} onChange={e=>setOrdemModulo(e.target.value)} />
            </div>
            <div className="col-2">
              <button className="btn btn-primary w-100" type="submit">Salvar</button>
            </div>
            {erroModulo && <div className="col-12 text-danger">{erroModulo}</div>}
          </form>
        </div>

        <div className="col-md-6">
          <h5 className="mt-3">Adicionar Aula</h5>
          <form className="row g-2" onSubmit={salvarAula}>
            <div className="col-6">
              <label className="form-label">Módulo</label>
              <select className="form-select" value={idModuloAula} onChange={e=>setIdModuloAula(e.target.value)}>
                <option value="">Selecione um módulo...</option>
                {modulosDoCurso(cursoSelecionado).map(m => <option key={m.id} value={m.id}>{m.ordem}. {m.titulo}</option>)}
              </select>
            </div>
            <div className="col-6">
              <label className="form-label">Título</label>
              <input className="form-control" value={tituloAula} onChange={e=>setTituloAula(e.target.value)} />
            </div>
            <div className="col-4">
              <label className="form-label">Tipo</label>
              <select className="form-select" value={tipoConteudo} onChange={e=>setTipoConteudo(e.target.value)}>
                <option>Vídeo</option>
                <option>Texto</option>
                <option>Quiz</option>
              </select>
            </div>
            <div className="col-4">
              <label className="form-label">Duração (min)</label>
              <input className="form-control" type="number" min="0" value={duracaoAula} onChange={e=>setDuracaoAula(e.target.value)} />
            </div>
            <div className="col-4">
              <label className="form-label">Ordem</label>
              <input className="form-control" type="number" min="1" value={ordemAula} onChange={e=>setOrdemAula(e.target.value)} />
            </div>
            <div className="col-8">
              <label className="form-label">URL (opcional)</label>
              <input className="form-control" value={urlAula} onChange={e=>setUrlAula(e.target.value)} />
            </div>
            <div className="col-4 d-flex align-items-end">
              <button className="btn btn-primary w-100" type="submit">Salvar Aula</button>
            </div>
            {erroAula && <div className="col-12 text-danger">{erroAula}</div>}
          </form>
        </div>
      </div>

      <hr />

      <div id="areaVisualizacao">
        {!cursoSelecionado && (
          <p className="text-muted">Selecione um curso para visualizar sua estrutura.</p>
        )}

        {cursoSelecionado && (
          (() => {
            const modulos = modulosDoCurso(cursoSelecionado)
            if (modulos.length === 0) return (<div className="alert alert-info">Este curso ainda não tem módulos. Adicione um módulo acima.</div>)

            return (
              <div className="accordion" id="accordionModulos">
                {modulos.map((modulo, idx) => (
                  <div className="accordion-item" key={modulo.id}>
                    <h2 className="accordion-header">
                      <button className={`accordion-button ${idx>0? 'collapsed':''}`} type="button" data-bs-toggle="collapse" data-bs-target={`#modulo-${modulo.id}`}>
                        <span className="badge bg-secondary me-2">{modulo.ordem}</span>
                        {modulo.titulo}
                        <span className="badge bg-light text-dark ms-2">{aulasDoModulo(modulo.id).length} aulas</span>
                      </button>
                    </h2>
                    <div id={`modulo-${modulo.id}`} className={`accordion-collapse collapse ${idx===0? 'show':''}`}>
                      <div className="accordion-body p-0">
                        <div className="table-responsive">
                          <table className="table table-sm table-hover mb-0">
                            <thead className="table-light">
                              <tr>
                                <th style={{width:50}}>Ordem</th>
                                <th>Título</th>
                                <th>Tipo</th>
                                <th>Duração</th>
                                <th>Ações</th>
                              </tr>
                            </thead>
                            <tbody>
                              {aulasDoModulo(modulo.id).length === 0 && (
                                <tr><td colSpan="5" className="text-center text-muted fst-italic">Nenhuma aula neste módulo ainda.</td></tr>
                              )}
                              {aulasDoModulo(modulo.id).map(aula => (
                                <tr key={aula.id}>
                                  <td>{aula.ordem}</td>
                                  <td>{aula.titulo}</td>
                                  <td><span className={`badge ${aula.tipoConteudo==='Vídeo'?'bg-danger':aula.tipoConteudo==='Texto'?'bg-primary':'bg-warning text-dark'}`}>{aula.tipoConteudo}</span></td>
                                  <td>{aula.duracaoMinutos? aula.duracaoMinutos + ' min' : '—'}</td>
                                  <td>
                                    {aula.urlConteudo ? <a href={aula.urlConteudo} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-secondary">🔗 Ver</a> : '—'}
                                    <button className="btn btn-sm btn-outline-danger ms-1" onClick={()=>excluirAula(aula.id)}>🗑</button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <div className="p-2 border-top">
                          <button className="btn btn-sm btn-outline-danger" onClick={()=>excluirModulo(modulo.id)}>🗑 Excluir módulo "{modulo.titulo}"</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          })()
        )}
      </div>
    </div>
  )
}
