import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Plus, Trash2, Wand2 } from 'lucide-react'
import { Modal } from '@/components/Modal'
import {
  getInvoices,
  createInvoice,
  getInvoiceItems,
  type InvoiceRow,
  type InvoiceItemRow,
} from '@/controllers/invoicesController'
import { getClients, type Client } from '@/controllers/clientsController'
import { getProducts, type Product } from '@/controllers/productsController'

const IGV = 0.18

const STATUS_LABELS: Record<string, string> = {
  issued: 'Emitida',
  dispatched: 'Despachada',
  cancelled: 'Anulada',
}
const STATUS_STYLES: Record<string, string> = {
  issued: 'bg-blue-100 text-blue-700',
  dispatched: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

type Line = { product_id: string; quantity: number; unit_price: number }

function genInvoiceNumber() {
  return `F-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
}

export function FacturasPage() {
  const [invoices, setInvoices] = useState<InvoiceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [clients, setClients] = useState<Client[]>([])
  const [products, setProducts] = useState<Product[]>([])

  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [clientId, setClientId] = useState('')
  const [lines, setLines] = useState<Line[]>([])

  // Ver detalle
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailInvoice, setDetailInvoice] = useState<InvoiceRow | null>(null)
  const [detailItems, setDetailItems] = useState<InvoiceItemRow[]>([])

  async function openDetail(inv: InvoiceRow) {
    setDetailInvoice(inv)
    setDetailItems([])
    setDetailOpen(true)
    setDetailItems(await getInvoiceItems(inv.id))
  }

  function load() {
    setLoading(true)
    getInvoices()
      .then(setInvoices)
      .catch(() => setInvoices([]))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  function openNew() {
    setInvoiceNumber(genInvoiceNumber())
    setClientId('')
    setLines([{ product_id: '', quantity: 1, unit_price: 0 }])
    setError('')
    setOpen(true)
    getClients().then((c) => setClients(c.filter((x) => x.active)))
    getProducts().then((p) => setProducts(p.filter((x) => x.active)))
  }

  const subtotal = useMemo(
    () => lines.reduce((s, l) => s + l.quantity * l.unit_price, 0),
    [lines],
  )
  const tax = useMemo(() => subtotal * IGV, [subtotal])
  const total = useMemo(() => subtotal + tax, [subtotal, tax])

  function updateLine(i: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)))
  }

  function onSelectProduct(i: number, productId: string) {
    const prod = products.find((p) => p.id === productId)
    updateLine(i, { product_id: productId, unit_price: prod ? prod.sale_price : 0 })
  }

  function addLine() {
    setLines((prev) => [...prev, { product_id: '', quantity: 1, unit_price: 0 }])
  }
  function removeLine(i: number) {
    setLines((prev) => prev.filter((_, idx) => idx !== i))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const valid = lines.filter((l) => l.product_id && l.quantity > 0)
    if (!clientId) return setError('Selecciona un cliente.')
    if (valid.length === 0) return setError('Agrega al menos un producto.')

    setSaving(true)
    try {
      await createInvoice(
        {
          invoice_number: invoiceNumber,
          client_id: clientId,
          subtotal,
          tax,
          total,
        },
        valid.map((l) => ({
          product_id: l.product_id,
          quantity: l.quantity,
          unit_price: l.unit_price,
          subtotal: l.quantity * l.unit_price,
        })),
      )
      setOpen(false)
      load()
    } catch {
      setError('No se pudo guardar la factura. ¿Número duplicado?')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={openNew}
          className="flex items-center gap-2 rounded-lg bg-blue px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-deep transition"
        >
          <Plus size={18} />
          Nueva factura
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Número</th>
              <th className="px-4 py-3 font-medium">Cliente</th>
              <th className="px-4 py-3 font-medium">Fecha</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium text-right">Detalle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  Cargando...
                </td>
              </tr>
            ) : invoices.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  No hay facturas
                </td>
              </tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {inv.invoice_number}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {inv.clients?.full_name ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{inv.invoice_date}</td>
                  <td className="px-4 py-3 text-slate-600">{inv.total.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        STATUS_STYLES[inv.status] ?? 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {STATUS_LABELS[inv.status] ?? inv.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => openDetail(inv)}
                      className="text-sm text-blue hover:underline"
                    >
                      Ver
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal ver detalle */}
      <Modal
        open={detailOpen}
        title={`Factura ${detailInvoice?.invoice_number ?? ''}`}
        onClose={() => setDetailOpen(false)}
        wide
      >
        <div className="space-y-4">
          {detailInvoice && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <p className="text-xs text-slate-400">Cliente</p>
                <p className="text-sm text-slate-700">
                  {detailInvoice.clients?.full_name ?? '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Fecha</p>
                <p className="text-sm text-slate-700">{detailInvoice.invoice_date}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Estado</p>
                <span
                  className={`inline-block mt-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                    STATUS_STYLES[detailInvoice.status] ?? 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {STATUS_LABELS[detailInvoice.status] ?? detailInvoice.status}
                </span>
              </div>
            </div>
          )}
          <div className="rounded-lg border border-slate-200 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Producto</th>
                  <th className="px-3 py-2 text-center font-medium">Cant.</th>
                  <th className="px-3 py-2 text-right font-medium">P. Unit.</th>
                  <th className="px-3 py-2 text-right font-medium">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {detailItems.map((it) => (
                  <tr key={it.id}>
                    <td className="px-3 py-2 text-slate-700">
                      <span className="text-xs text-slate-400">
                        {it.products?.code}
                      </span>{' '}
                      {it.products?.name ?? '—'}
                    </td>
                    <td className="px-3 py-2 text-center text-slate-600">
                      {it.quantity}
                    </td>
                    <td className="px-3 py-2 text-right text-slate-600">
                      {it.unit_price.toFixed(2)}
                    </td>
                    <td className="px-3 py-2 text-right text-slate-700 font-medium">
                      {it.subtotal.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {detailInvoice && (
            <div className="flex justify-end">
              <div className="w-56 space-y-1 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{detailInvoice.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>IGV</span>
                  <span>{detailInvoice.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-1 font-semibold text-slate-900">
                  <span>Total</span>
                  <span>{detailInvoice.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>

      <Modal open={open} title="Nueva factura" onClose={() => setOpen(false)} wide>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Número</label>
              <div className="flex gap-2">
                <input
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  required
                  className={`${inputCls} flex-1`}
                />
                <button
                  type="button"
                  onClick={() => setInvoiceNumber(genInvoiceNumber())}
                  title="Generar"
                  className="shrink-0 rounded-lg border border-slate-300 px-2.5 text-slate-500 hover:bg-slate-50 hover:text-blue"
                >
                  <Wand2 size={16} />
                </button>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Cliente</label>
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className={`${inputCls} w-full`}
              >
                <option value="">Selecciona...</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.full_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-700">
                Detalle de productos
              </label>
              <button
                type="button"
                onClick={addLine}
                className="flex items-center gap-1 text-sm text-blue hover:underline"
              >
                <Plus size={14} />
                Agregar producto
              </button>
            </div>

            <div className="rounded-lg border border-slate-200 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-500 text-xs">
                  <tr>
                    <th className="px-2 py-2 text-left font-medium">Producto</th>
                    <th className="px-2 py-2 text-center font-medium w-24">Cant.</th>
                    <th className="px-2 py-2 text-center font-medium w-28">P. Unit.</th>
                    <th className="px-2 py-2 text-right font-medium w-24">Subtotal</th>
                    <th className="w-8" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lines.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-2 py-4 text-center text-slate-400">
                        Agrega productos a la factura
                      </td>
                    </tr>
                  ) : (
                    lines.map((l, i) => (
                      <tr key={i}>
                        <td className="px-2 py-2">
                          <select
                            value={l.product_id}
                            onChange={(e) => onSelectProduct(i, e.target.value)}
                            className={`${inputCls} w-full`}
                          >
                            <option value="">Seleccionar...</option>
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.code} — {p.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="number"
                            min="1"
                            value={l.quantity}
                            onChange={(e) =>
                              updateLine(i, { quantity: Number(e.target.value) || 0 })
                            }
                            className={`${inputCls} w-full text-center`}
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={l.unit_price}
                            onChange={(e) =>
                              updateLine(i, { unit_price: Number(e.target.value) || 0 })
                            }
                            className={`${inputCls} w-full text-center`}
                          />
                        </td>
                        <td className="px-2 py-2 text-right text-slate-700 font-medium">
                          {(l.quantity * l.unit_price).toFixed(2)}
                        </td>
                        <td className="px-2 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => removeLine(i)}
                            className="text-slate-400 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totales */}
          <div className="flex justify-end">
            <div className="w-56 space-y-1 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>IGV (18%)</span>
                <span>{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1 font-semibold text-slate-900">
                <span>Total</span>
                <span>{total.toFixed(2)}</span>
              </div>
            </div>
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
              {saving ? 'Guardando...' : 'Guardar factura'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

const inputCls =
  'rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue focus:border-transparent'
