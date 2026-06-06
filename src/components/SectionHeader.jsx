import React from 'react'

export default function SectionHeader({ title, subtitle }) {
  return (
    <div className="mb-4">
      <h2>{title}</h2>
      {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
    </div>
  )
}
