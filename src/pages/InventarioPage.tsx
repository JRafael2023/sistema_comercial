import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { Modal } from '@/components/Modal'
import { MovimientosStock } from '@/pages/MovimientosStock'
import {
  getReceptions,
  getReceivableOrders,
  getOrderDetails,
  createReception,
  type ReceptionRow,
  type ReceivableOrder,
} from '@/controllers/receptionsController'

type Line = {
  product_id: string
  name: string
  code: string
  ordered: number
  received: number
}

function genReceptionNumber() {
  return `REC-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
}

export function InventarioPage() {
  const [tab, setTab] = useState<'recepciones' | 'movimientos'>('recepciones')
  const [receptions, setReceptions] = useState<ReceptionRow[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [orders, setOrders] = useState<ReceivableOrder[]>([])
  const [orderId, setOrderId] = useState('')
  const [receptionNumber, setReceptionNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [lines, setLines] = useState<Line[]>([])

  function load() {
    setLoading(true)
    getReceptions()
      .then(setReceptions)
      .catch(() => setReceptions([]))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  function openNew() {
    setReceptionNumber(genReceptionNumber())
    setOrderId('')
    setNotes('')
    setLines([])
    setError('')
    setOpen(true)
    getReceivableOrders().then(setOrders)
  }

  async function onSelectOrder(id: string) {
    setOrderId(id)
    setLines([])
    if (!id) return
    const details = await getOrderDetails(id)
    setLines(
      details.map((d) => ({
        product_id: d.product_id,
        name: d.products?.name ?? '',
        code: d.products?.code ?? '',
        ordered: d.quantity,
        received: d.quantity, // por defecto, igual a lo pedido
      })),
    )
  }

  function setReceived(i: number, value: number) {
    setLines((prev) =>
      prev.map((l, idx) => (idx === i ? { ...l, received: value } : l)),
    )
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!orderId) return setError('Selecciona una orden de compra.')
    const items = lines
      .filter((l) => l.received > 0)
      .map((l) => ({ product_id: l.product_id, quantity_received: l.received }))
    if (items.length === 0) return setError('Ingresa al menos una cantidad recibida.')

    setSaving(true)
    try {
      await createReception(orderId, receptionNumber, notes || null, items)
      setOpen(false)
      load()
    } catch {
      setError('No se pudo registrar la recepción.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200">
        <button
          onClick={() => setTab('recepciones')}
          className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition ${
            tab === 'recepciones'
              ? 'border-blue text-blue'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Recepciones
        </button>
        <button
          onClick={() => setTab('movimientos')}
          className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition ${
            tab === 'movimientos'
              ? 'border-blue text-blue'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Movimientos de stock
        </button>
      </div>

      {tab === 'movimientos' && <MovimientosStock />}

      {tab === 'recepciones' && (
      <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={openNew}
          className="flex items-center gap-2 rounded-lg bg-blue px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-deep transition"
        >
          <Plus size={18} />
          Nueva recepción
        </button>
      </div>

      {/* Tabla de recepciones */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Número</th>
              <th className="px-4 py-3 font-medium">Orden de compra</th>
              <th className="px-4 py-3 font-medium">Proveedor</th>
              <th className="px-4 py-3 font-medium">Total recibido</th>
              <th className="px-4 py-3 font-medium">Fecha</th>
              <th className="px-4 py-3 font-medium">Notas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  Cargando...
                </td>
              </tr>
            ) : receptions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  No hay recepciones registradas
                </td>
              </tr>
            ) : (
              receptions.map((r) => {
                const totalReceived = r.reception_details.reduce(
                  (sum, d) => sum + d.quantity_received,
                  0,
                )
                return (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {r.reception_number}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {r.purchase_orders?.order_number ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {r.purchase_orders?.suppliers?.business_name ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-blue-light text-blue-deep px-2.5 py-1 text-xs font-medium">
                        {totalReceived} und.
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {r.reception_date}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {r.notes || '—'}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
      </div>
      )}

      {/* Modal nueva recepción */}
      <Modal
        open={open}
        title="Nueva recepción de mercadería"
        onClose={() => setOpen(false)}
        wide
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Número</label>
              <input value={receptionNumber} readOnly className={`${inputCls} w-full bg-slate-50`} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">
                Orden de compra
              </label>
              <select
                value={orderId}
                onChange={(e) => onSelectOrder(e.target.value)}
                className={`${inputCls} w-full`}
              >
                <option value="">Selecciona una OC...</option>
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.order_number} — {o.suppliers?.business_name ?? ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Detalle: pedido vs recibido */}
          {lines.length > 0 && (
            <div className="rounded-lg border border-slate-200 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-500 text-xs">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">Producto</th>
                    <th className="px-3 py-2 text-center font-medium w-24">Pedido</th>
                    <th className="px-3 py-2 text-center font-medium w-28">Recibido</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lines.map((l, i) => (
                    <tr key={l.product_id}>
                      <td className="px-3 py-2">
                        <span className="text-xs text-slate-400">{l.code}</span>{' '}
                        {l.name}
                      </td>
                      <td className="px-3 py-2 text-center text-slate-600">
                        {l.ordered}
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min="0"
                          value={l.received}
                          onChange={(e) =>
                            setReceived(i, Number(e.target.value) || 0)
                          }
                          className={`${inputCls} w-full text-center`}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Notas</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. llegó incompleto (opcional)"
              className={`${inputCls} w-full`}
            />
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-deep disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Registrar recepción'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

const inputCls =
  'rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue focus:border-transparent'
