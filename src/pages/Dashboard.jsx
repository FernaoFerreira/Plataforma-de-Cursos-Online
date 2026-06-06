import React, { useEffect, useState } from 'react'
import api from '../services/api'
import DataCard from '../components/DataCard'
import SectionHeader from '../components/SectionHeader'

export default function Dashboard() {
  const [counts, setCounts] = useState({ courses:0, users:0, enrollments:0, categories:0 })

  useEffect(() => {
    async function load() {
      try {
        const [coursesRes, usersRes, enrollRes, catRes] = await Promise.all([
          api.get('/courses'),
          api.get('/users'),
          api.get('/enrollments'),
          api.get('/categories')
        ])
        setCounts({
          courses: coursesRes.data.length,
          users: usersRes.data.length,
          enrollments: enrollRes.data.length,
          categories: catRes.data.length
        })
      } catch (err) {
        console.error('API load error', err)
      }
    }
    load()
  }, [])

  return (
    <div>
      <SectionHeader title="Dashboard" subtitle="Visão geral da plataforma" />
      <div className="row g-3">
        <DataCard value={counts.courses} label="Cursos" theme="primary" />
        <DataCard value={counts.users} label="Usuários" theme="success" />
        <DataCard value={counts.enrollments} label="Matrículas" theme="warning" />
        <DataCard value={counts.categories} label="Categorias" theme="danger" />
      </div>
    </div>
  )
}
