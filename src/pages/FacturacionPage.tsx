import { useState } from 'react'
import type { ReactNode } from 'react'
import { FacturasPage } from '@/pages/FacturasPage'
import { ClientesPage } from '@/pages/ClientesPage'

export function FacturacionPage() {
  const [tab, setTab] = useState<'facturas' | 'clientes'>('facturas')

  return (
    <div className="space-y-4">
      <div className="flex gap-1 border-b border-slate-200">
        <TabButton active={tab === 'facturas'} onClick={() => setTab('facturas')}>
          Facturas
        </TabButton>
        <TabButton active={tab === 'clientes'} onClick={() => setTab('clientes')}>
          Clientes
        </TabButton>
      </div>

      {tab === 'facturas' ? <FacturasPage /> : <ClientesPage />}
    </div>
  )
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition ${
        active
          ? 'border-blue text-blue'
          : 'border-transparent text-slate-500 hover:text-slate-700'
      }`}
    >
      {children}
    </button>
  )
}
