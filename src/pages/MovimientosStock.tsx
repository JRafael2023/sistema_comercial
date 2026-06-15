import { useEffect, useState } from 'react'
import { ArrowUp, ArrowDown } from 'lucide-react'
import {
  getStockMovements,
  type StockMovementRow,
} from '@/controllers/receptionsController'

const TYPE_LABELS: Record<string, string> = {
  reception: 'Ingreso',
  dispatch: 'Salida',
  adjustment: 'Ajuste',
}

export function MovimientosStock() {
  const [movements, setMovements] = useState<StockMovementRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getStockMovements()
      .then(setMovements)
      .catch(() => setMovements([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-slate-500 text-left">
          <tr>
            <th className="px-4 py-3 font-medium">Producto</th>
            <th className="px-4 py-3 font-medium">Tipo</th>
            <th className="px-4 py-3 font-medium">Cantidad</th>
            <th className="px-4 py-3 font-medium">Fecha</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {loading ? (
            <tr>
              <td colSpan={4} className="px-4 py-10 text-center text-slate-400">
                Cargando...
              </td>
            </tr>
          ) : movements.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-4 py-10 text-center text-slate-400">
                No hay movimientos de stock
              </td>
            </tr>
          ) : (
            movements.map((m) => {
              const isIn = m.quantity >= 0
              return (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-700">
                    <span className="text-xs text-slate-400">
                      {m.products?.code}
                    </span>{' '}
                    {m.products?.name ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {TYPE_LABELS[m.movement_type] ?? m.movement_type}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        isIn ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {isIn ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                      {isIn ? '+' : ''}
                      {m.quantity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(m.created_at).toLocaleString('es-PE')}
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
