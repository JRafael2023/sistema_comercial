import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  Package,
  Users,
  Building2,
  ShoppingCart,
  Receipt,
  Truck,
  TrendingUp,
  TrendingDown,
  TriangleAlert,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  getDashboardStats,
  getDashboardExtras,
  type DashboardStats,
  type DashboardExtras,
} from '@/controllers/dashboardController'

type Card = { key: keyof DashboardStats; label: string; icon: LucideIcon }

const CARDS: Card[] = [
  { key: 'products', label: 'Productos', icon: Package },
  { key: 'clients', label: 'Clientes', icon: Users },
  { key: 'suppliers', label: 'Proveedores', icon: Building2 },
  { key: 'purchaseOrders', label: 'Órdenes de compra', icon: ShoppingCart },
  { key: 'invoices', label: 'Facturas', icon: Receipt },
  { key: 'dispatches', label: 'Despachos', icon: Truck },
]

const money = (n: number) => `S/ ${n.toFixed(2)}`

export function InicioPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [extras, setExtras] = useState<DashboardExtras | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getDashboardStats(), getDashboardExtras()])
      .then(([s, e]) => {
        setStats(s)
        setExtras(e)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Resumen general</h2>
        <p className="text-sm text-slate-500">Vista rápida del estado del sistema.</p>
      </div>

      {/* Resumen financiero */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-lg bg-green-100 flex items-center justify-center text-green-700">
              <TrendingUp size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total facturado (ventas)</p>
              <p className="text-2xl font-bold text-slate-900">
                {loading ? '—' : money(extras?.totalSales ?? 0)}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-lg bg-blue-light flex items-center justify-center text-blue-deep">
              <TrendingDown size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total en compras</p>
              <p className="text-2xl font-bold text-slate-900">
                {loading ? '—' : money(extras?.totalPurchases ?? 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tarjetas de conteo */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {CARDS.map(({ key, label, icon: Icon }) => (
          <div
            key={key}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="flex items-center gap-2 text-slate-400">
              <Icon size={16} />
              <span className="text-xs">{label}</span>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {loading ? '—' : stats?.[key] ?? 0}
            </p>
          </div>
        ))}
      </div>

      {/* Últimas facturas + últimas órdenes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title="Últimas facturas">
          {extras && extras.recentInvoices.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {extras.recentInvoices.map((inv) => (
                <li key={inv.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {inv.invoice_number}
                    </p>
                    <p className="text-xs text-slate-500">
                      {inv.clients?.full_name ?? '—'} · {inv.invoice_date}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-slate-900">
                    {money(inv.total)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty />
          )}
        </Panel>

        <Panel title="Últimas órdenes de compra">
          {extras && extras.recentOrders.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {extras.recentOrders.map((o) => (
                <li key={o.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {o.order_number}
                    </p>
                    <p className="text-xs text-slate-500">
                      {o.suppliers?.business_name ?? '—'} · {o.order_date}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-slate-900">
                    {money(o.total)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty />
          )}
        </Panel>
      </div>

      {/* Stock bajo */}
      <Panel title="Productos con stock bajo (menos de 10)">
        {extras && extras.lowStockProducts.length > 0 ? (
          <ul className="divide-y divide-slate-100">
            {extras.lowStockProducts.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-2">
                  <TriangleAlert size={16} className="text-amber-500" />
                  <span className="text-sm text-slate-700">
                    <span className="text-xs text-slate-400">{p.code}</span> {p.name}
                  </span>
                </div>
                <span className="rounded-full bg-amber-100 text-amber-700 px-2.5 py-1 text-xs font-medium">
                  {p.stock} und.
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-4 text-sm text-slate-400 text-center">
            No hay productos con stock bajo.
          </p>
        )}
      </Panel>
    </div>
  )
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="text-sm font-semibold text-slate-800 mb-1">{title}</h3>
      {children}
    </div>
  )
}

function Empty() {
  return (
    <p className="py-4 text-sm text-slate-400 text-center">Sin registros aún.</p>
  )
}
