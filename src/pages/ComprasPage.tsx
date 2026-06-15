import { useState } from 'react'
import type { ReactNode } from 'react'
import { OrdenesCompraPage } from '@/pages/OrdenesCompraPage'
import { ProveedoresPage } from '@/pages/ProveedoresPage'

export function ComprasPage() {
  const [tab, setTab] = useState<'ordenes' | 'proveedores'>('ordenes')

  return (
    <div className="space-y-4">
      <div className="flex gap-1 border-b border-slate-200">
        <TabButton active={tab === 'ordenes'} onClick={() => setTab('ordenes')}>
          Órdenes de Compra
        </TabButton>
        <TabButton
          active={tab === 'proveedores'}
          onClick={() => setTab('proveedores')}
        >
          Proveedores
        </TabButton>
      </div>

      {tab === 'ordenes' ? <OrdenesCompraPage /> : <ProveedoresPage />}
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
