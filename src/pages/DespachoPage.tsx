import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { Modal } from '@/components/Modal'
import {
  getDispatches,
  getDispatchableInvoices,
  createDispatch,
  updateDispatchStatus,
  type DispatchRow,
  type DispatchableInvoice,
} from '@/controllers/dispatchesController'

const STATUS: { value: string; label: string }[] = [
  { value: 'pending', label: 'Pendiente' },
  { value: 'in_transit', label: 'En camino' },
  { value: 'delivered', label: 'Entregado' },
]
const STATUS_TEXT: Record<string, string> = {
  pending: 'text-amber-600',
  in_transit: 'text-blue-600',
  delivered: 'text-green-600',
}

function genDispatchNumber() {
  return `DESP-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
}

export function DespachoPage() {
  const [dispatches, setDispatches] = useState<DispatchRow[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [invoices, setInvoices] = useState<DispatchableInvoice[]>([])
  const [dispatchNumber, setDispatchNumber] = useState('')
  const [invoiceId, setInvoiceId] = useState('')
  const [address, setAddress] = useState('')
  const [carrier, setCarrier] = useState('')

  function load() {
    setLoading(true)
    getDispatches()
      .then(setDispatches)
      .catch(() => setDispatches([]))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  function openNew() {
    setDispatchNumber(genDispatchNumber())
    setInvoiceId('')
    setAddress('')
    setCarrier('')
    setError('')
    setOpen(true)
    getDispatchableInvoices().then(setInvoices)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!invoiceId) return setError('Selecciona una factura.')
    if (!address.trim()) return setError('Ingresa la dirección de entrega.')

    setSaving(true)
    try {
      await createDispatch(invoiceId, dispatchNumber, address.trim(), carrier || null)
      setOpen(false)
      load()
    } catch {
      setError('No se pudo registrar el despacho.')
    } finally {
      setSaving(false)
    }
  }

  async function changeStatus(d: DispatchRow, status: string) {
    await updateDispatchStatus(d.id, status)
    setDispatches((prev) =>
      prev.map((x) => (x.id === d.id ? { ...x, status } : x)),
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={openNew}
          className="flex items-center gap-2 rounded-lg bg-blue px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-deep transition"
        >
          <Plus size={18} />
          Nuevo despacho
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Número</th>
              <th className="px-4 py-3 font-medium">Factura</th>
              <th className="px-4 py-3 font-medium">Cliente</th>
              <th className="px-4 py-3 font-medium">Dirección</th>
              <th className="px-4 py-3 font-medium">Fecha</th>
              <th className="px-4 py-3 font-medium">Estado de entrega</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  Cargando...
                </td>
              </tr>
            ) : dispatches.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  No hay despachos registrados
                </td>
              </tr>
            ) : (
              dispatches.map((d) => {
                const currentIdx = STATUS.findIndex((s) => s.value === d.status)
                return (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {d.dispatch_number}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {d.invoices?.invoice_number ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {d.invoices?.clients?.full_name ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{d.delivery_address}</td>
                  <td className="px-4 py-3 text-slate-600">{d.dispatch_date}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          d.status === 'delivered'
                            ? 'bg-green-500'
                            : d.status === 'in_transit'
                              ? 'bg-blue-500'
                              : 'bg-amber-500'
                        }`}
                      />
                      <select
                        value={d.status}
                        disabled={d.status === 'delivered'}
                        onChange={(e) => changeStatus(d, e.target.value)}
                        className={`rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue disabled:cursor-not-allowed disabled:opacity-70 ${
                          STATUS_TEXT[d.status] ?? 'text-slate-700'
                        }`}
                      >
                        {STATUS.filter((_, idx) => idx >= currentIdx).map((s) => (
                          <option key={s.value} value={s.value} className="text-slate-700">
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal open={open} title="Nuevo despacho" onClose={() => setOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Número</label>
              <input
                value={dispatchNumber}
                readOnly
                className={`${inputCls} w-full bg-slate-50`}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Factura</label>
              <select
                value={invoiceId}
                onChange={(e) => setInvoiceId(e.target.value)}
                className={`${inputCls} w-full`}
              >
                <option value="">Selecciona una factura...</option>
                {invoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.invoice_number} — {inv.clients?.full_name ?? ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">
              Dirección de entrega
            </label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Av. / Jr. ..."
              className={`${inputCls} w-full`}
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">
              Transportista (opcional)
            </label>
            <input
              value={carrier}
              onChange={(e) => setCarrier(e.target.value)}
              placeholder="Nombre del transportista"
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
              {saving ? 'Guardando...' : 'Registrar despacho'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

const inputCls =
  'rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue focus:border-transparent'
