import React, { useEffect, useState } from 'react'
import api from '../services/api'

function calcularDataFim(dataInicioStr, meses) {
  const data = new Date(dataInicioStr + 'T00:00:00')
  data.setMonth(data.getMonth() + meses)
  return data.toISOString().slice(0, 10)
}

export default function Financeiro() {
  const [plans, setPlans] = useState([])
  const [subscriptions, setSubscriptions] = useState([])
  const [payments, setPayments] = useState([])
  const [users, setUsers] = useState([])

  const [planName, setPlanName] = useState('')
  const [planDesc, setPlanDesc] = useState('')
  const [planPrice, setPlanPrice] = useState('')
  const [planMonths, setPlanMonths] = useState(1)
  const [planErro, setPlanErro] = useState('')

  const [subUser, setSubUser] = useState('')
  const [subPlan, setSubPlan] = useState('')
  const [subStart, setSubStart] = useState('')
  const [subEnd, setSubEnd] = useState('')
  const [subErro, setSubErro] = useState('')

  const [paySub, setPaySub] = useState('')
  const [payMethod, setPayMethod] = useState('')
  const [payErro, setPayErro] = useState('')
  const [recibo, setRecibo] = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    try {
      const [pRes, sRes, payRes, uRes] = await Promise.all([
        api.get('/plans'),
        api.get('/subscriptions'),
        api.get('/payments'),
        api.get('/users')
      ])
      setPlans(pRes.data)
      setSubscriptions(sRes.data)
      setPayments(payRes.data)
      setUsers(uRes.data)
    } catch (err) {
      console.error('Erro ao carregar dados financeiros', err)
    }
  }

  async function salvarPlano(e) {
    e.preventDefault()
    if (!planName.trim()) { setPlanErro('Nome do plano obrigatório'); return }
    if (!planPrice || Number(planPrice) <= 0) { setPlanErro('Preço inválido'); return }
    if (!planMonths || Number(planMonths) < 1) { setPlanErro('Duração inválida'); return }

    try {
      const payload = { nome: planName, descricao: planDesc, preco: Number(planPrice), duracaoMeses: Number(planMonths) }
      const res = await api.post('/plans', payload)
      setPlans(prev => [...prev, res.data])
      setPlanName('')
      setPlanDesc('')
      setPlanPrice('')
      setPlanMonths(1)
      setPlanErro('')
    } catch (err) {
      console.error('Erro ao salvar plano', err)
      setPlanErro('Erro ao salvar plano')
    }
  }

  function atualizarDataFim() {
    if (!subPlan || !subStart) { setSubEnd(''); return }
    const plano = plans.find(p => String(p.id) === String(subPlan))
    if (plano) {
      setSubEnd(calcularDataFim(subStart, Number(plano.duracaoMeses)))
    }
  }

  async function salvarAssinatura(e) {
    e.preventDefault()
    if (!subUser) { setSubErro('Selecione um usuário'); return }
    if (!subPlan) { setSubErro('Selecione um plano'); return }
    if (!subStart) { setSubErro('Informe data de início'); return }
    if (!subEnd) { setSubErro('Data de fim inválida'); return }

    try {
      const payload = { userId: subUser, planId: subPlan, dateStart: subStart, dateEnd: subEnd }
      const res = await api.post('/subscriptions', payload)
      setSubscriptions(prev => [...prev, res.data])
      setSubUser('')
      setSubPlan('')
      setSubStart('')
      setSubEnd('')
      setSubErro('')
    } catch (err) {
      console.error('Erro ao salvar assinatura', err)
      setSubErro('Erro ao salvar assinatura')
    }
  }

  async function pagar(e) {
    e.preventDefault()
    if (!paySub) { setPayErro('Selecione uma assinatura'); return }
    if (!payMethod) { setPayErro('Selecione método de pagamento'); return }

    const assinatura = subscriptions.find(s => String(s.id) === String(paySub))
    if (!assinatura) { setPayErro('Assinatura inválida'); return }
    const plano = plans.find(p => String(p.id) === String(assinatura.planId))
    if (!plano) { setPayErro('Plano da assinatura não encontrado'); return }

    try {
      const payload = { subscriptionId: paySub, amount: plano.preco, method: payMethod, datePayment: new Date().toISOString() }
      const res = await api.post('/payments', payload)
      setPayments(prev => [...prev, res.data])
      setRecibo(`Pagamento confirmado! Método: ${payMethod} | Valor: R$ ${parseFloat(plano.preco).toFixed(2)} | Data: ${new Date().toLocaleDateString('pt-BR')}`)
      setPaySub('')
      setPayMethod('')
      setPayErro('')
    } catch (err) {
      console.error('Erro ao registrar pagamento', err)
      setPayErro('Erro ao registrar pagamento')
    }
  }

  const getUser = id => users.find(u => u.id === id)
  const getPlan = id => plans.find(p => p.id === id)

  useEffect(() => { atualizarDataFim() }, [subPlan, subStart, plans])

  return (
    <div>
      <h2 className="mb-4">Financeiro</h2>
      <div className="row">
        <div className="col-lg-4 col-md-6 mb-4">
          <div className="card p-3 h-100">
            <h5>Planos</h5>
            <form className="row g-2" onSubmit={salvarPlano}>
              <div className="col-12">
                <label className="form-label">Nome do plano</label>
                <input className="form-control" value={planName} onChange={e => setPlanName(e.target.value)} />
              </div>
              <div className="col-12">
                <label className="form-label">Descrição</label>
                <input className="form-control" value={planDesc} onChange={e => setPlanDesc(e.target.value)} />
              </div>
              <div className="col-6">
                <label className="form-label">Preço</label>
                <input className="form-control" type="number" min="0" step="0.01" value={planPrice} onChange={e => setPlanPrice(e.target.value)} />
              </div>
              <div className="col-6">
                <label className="form-label">Duração (meses)</label>
                <input className="form-control" type="number" min="1" value={planMonths} onChange={e => setPlanMonths(e.target.value)} />
              </div>
              <div className="col-12">
                <button className="btn btn-primary w-100" type="submit">Salvar plano</button>
              </div>
              {planErro && <div className="col-12 text-danger">{planErro}</div>}
            </form>
          </div>
        </div>

        <div className="col-lg-4 col-md-6 mb-4">
          <div className="card p-3 h-100">
            <h5>Assinaturas</h5>
            <form className="row g-2" onSubmit={salvarAssinatura}>
              <div className="col-12">
                <label className="form-label">Usuário</label>
                <select className="form-select" value={subUser} onChange={e => setSubUser(e.target.value)}>
                  <option value="">Selecione um usuário...</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.nomeCompleto}</option>)}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label">Plano</label>
                <select className="form-select" value={subPlan} onChange={e => setSubPlan(e.target.value)}>
                  <option value="">Selecione um plano...</option>
                  {plans.map(p => <option key={p.id} value={p.id}>{p.nome} — R$ {parseFloat(p.preco).toFixed(2)}</option>)}
                </select>
              </div>
              <div className="col-6">
                <label className="form-label">Início</label>
                <input className="form-control" type="date" value={subStart} onChange={e => setSubStart(e.target.value)} />
              </div>
              <div className="col-6">
                <label className="form-label">Fim</label>
                <input className="form-control" type="date" value={subEnd} readOnly />
              </div>
              <div className="col-12">
                <button className="btn btn-primary w-100" type="submit">Salvar assinatura</button>
              </div>
              {subErro && <div className="col-12 text-danger">{subErro}</div>}
            </form>
          </div>
        </div>

        <div className="col-lg-4 col-md-12 mb-4">
          <div className="card p-3 h-100">
            <h5>Pagamentos</h5>
            <form className="row g-2" onSubmit={pagar}>
              <div className="col-12">
                <label className="form-label">Assinatura</label>
                <select className="form-select" value={paySub} onChange={e => setPaySub(e.target.value)}>
                  <option value="">Selecione uma assinatura...</option>
                  {subscriptions.map(s => {
                    const user = getUser(s.userId)
                    const plan = getPlan(s.planId)
                    return <option key={s.id} value={s.id}>{user ? user.nomeCompleto : 'Usuário'} — {plan ? plan.nome : 'Plano'}</option>
                  })}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label">Método</label>
                <select className="form-select" value={payMethod} onChange={e => setPayMethod(e.target.value)}>
                  <option value="">Selecione um método...</option>
                  <option>Cartão de Crédito</option>
                  <option>Cartão de Débito</option>
                  <option>Boleto</option>
                </select>
              </div>
              <div className="col-12">
                <button className="btn btn-success w-100" type="submit">Registrar pagamento</button>
              </div>
              {payErro && <div className="col-12 text-danger">{payErro}</div>}
            </form>
            {recibo && <div className="alert alert-success mt-3">{recibo}</div>}
          </div>
        </div>
      </div>

      <div className="row gy-4">
        <div className="col-12 col-lg-6">
          <h5>Planos cadastrados</h5>
          <div className="table-responsive">
            <table className="table table-sm table-hover">
              <thead className="table-light">
                <tr><th>Nome</th><th>Preço</th><th>Duração</th></tr>
              </thead>
              <tbody>
                {plans.length === 0 && <tr><td colSpan="3" className="text-center text-muted">Nenhum plano registrado.</td></tr>}
                {plans.map(p => (
                  <tr key={p.id}><td>{p.nome}</td><td>R$ {parseFloat(p.preco).toFixed(2)}</td><td>{p.duracaoMeses} mes(es)</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <h5>Assinaturas</h5>
          <div className="table-responsive">
            <table className="table table-sm table-hover">
              <thead className="table-light">
                <tr><th>Usuário</th><th>Plano</th><th>Início</th><th>Fim</th></tr>
              </thead>
              <tbody>
                {subscriptions.length === 0 && <tr><td colSpan="4" className="text-center text-muted">Nenhuma assinatura registrada.</td></tr>}
                {subscriptions.map(s => (
                  <tr key={s.id}><td>{getUser(s.userId)?.nomeCompleto || '—'}</td><td>{getPlan(s.planId)?.nome || '—'}</td><td>{s.dateStart}</td><td>{s.dateEnd}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <h5 className="mt-4">Pagamentos</h5>
      <div className="table-responsive">
        <table className="table table-sm table-hover">
          <thead className="table-light">
            <tr><th>Usuário</th><th>Plano</th><th>Valor</th><th>Método</th><th>Data</th></tr>
          </thead>
          <tbody>
            {payments.length === 0 && <tr><td colSpan="5" className="text-center text-muted">Nenhum pagamento registrado.</td></tr>}
            {payments.map(p => {
              const assin = subscriptions.find(s => String(s.id) === String(p.subscriptionId))
              const user = assin ? getUser(assin.userId) : null
              const plan = assin ? getPlan(assin.planId) : null
              return (
                <tr key={p.id}>
                  <td>{user?.nomeCompleto || '—'}</td>
                  <td>{plan?.nome || '—'}</td>
                  <td>R$ {parseFloat(p.amount).toFixed(2)}</td>
                  <td>{p.method}</td>
                  <td>{new Date(p.datePayment).toLocaleDateString('pt-BR')}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
