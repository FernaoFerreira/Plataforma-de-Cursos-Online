import React from 'react'

export default function DataCard({ value, label, theme }) {
  return (
    <div className="col-md-3">
      <div className={`card text-white bg-${theme}`}>
        <div className="card-body text-center">
          <h1>{value}</h1>
          <p className="mb-0">{label}</p>
        </div>
      </div>
    </div>
  )
}
