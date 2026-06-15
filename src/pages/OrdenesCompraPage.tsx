import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Plus, Trash2, Wand2 } from 'lucide-react'
import { Modal } from '@/components/Modal'
import {
  getPurchaseOrders,
  createPurchaseOrder,
  getOrderItems,
  type PurchaseOrderRow,
  type OrderItemRow,
} from '@/controllers/purchaseOrdersController'
import { getSuppliers, type Supplier } from '@/controllers/suppliersController'
import { getProducts, type Product } from '@/controllers/productsController'

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendiente',
  partial: 'Parcial',
  completed: 'Completada',
}

// Color por estado (para identificarlo de un vistazo)
const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  partial: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
}

type Line = { product_id: string; quantity: number; unit_price: number }

function genOrderNumber() {
  return `OC-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
}

export function OrdenesCompraPage() {
  const [orders, setOrders] = useState<PurchaseOrderRow[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [products, setProducts] = useState<Product[]>([])

  const [orderNumber, setOrderNumber] = useState('')
  const [supplierId, setSupplierId] = useState('')
  const [notes, setNotes] = useState('')
  const [lines, setLines] = useState<Line[]>([])

  // Ver detalle
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailOrder, setDetailOrder] = useState<PurchaseOrderRow | null>(null)
  const [detailItems, setDetailItems] = useState<OrderItemRow[]>([])

  async function openDetail(o: PurchaseOrderRow) {
    setDetailOrder(o)
    setDetailItems([])
    setDetailOpen(true)
    setDetailItems(await getOrderItems(o.id))
  }

  function load() {
    setLoading(true)
    getPurchaseOrders()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  function openNew() {
    setOrderNumber(genOrderNumber())
    setSupplierId('')
    setNotes('')
    setLines([{ product_id: '', quantity: 1, unit_price: 0 }])
    setError('')
    setOpen(true)
    // carga catálogos para el formulario
    getSuppliers().then((s) => setSuppliers(s.filter((x) => x.active)))
    getProducts().then((p) => setProducts(p.filter((x) => x.active)))
  }

  const total = useMemo(
    () => lines.reduce((sum, l) => sum + l.quantity * l.unit_price, 0),
    [lines],
  )

  function updateLine(i: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)))
  }

  function onSelectProduct(i: number, productId: string) {
    const prod = products.find((p) => p.id === productId)
    updateLine(i, {
      product_id: productId,
      unit_price: prod ? prod.purchase_price : 0,
    })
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
    if (!supplierId) return setError('Selecciona un proveedor.')
    if (valid.length === 0) return setError('Agrega al menos un producto.')

    setSaving(true)
    try {
      await createPurchaseOrder(
        { order_number: orderNumber, supplier_id: supplierId, notes: notes || null, total },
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
      setError('No se pudo guardar la orden. ¿Número duplicado?')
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
          Nueva orden de compra
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Número</th>
              <th className="px-4 py-3 font-medium">Proveedor</th>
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
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  No hay órdenes de compra
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {o.order_number}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {o.suppliers?.business_name ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{o.order_date}</td>
                  <td className="px-4 py-3 text-slate-600">{o.total.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        STATUS_STYLES[o.status] ?? 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {STATUS_LABELS[o.status] ?? o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => openDetail(o)}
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
        title={`Orden ${detailOrder?.order_number ?? ''}`}
        onClose={() => setDetailOpen(false)}
        wide
      >
        {detailOrder && (
          <div className="space-y-4">
            {/* Cabecera con info */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <Info label="Proveedor" value={detailOrder.suppliers?.business_name ?? '—'} />
              <Info label="Fecha" value={detailOrder.order_date} />
              <div>
                <p className="text-xs text-slate-400">Estado</p>
                <span
                  className={`inline-block mt-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                    STATUS_STYLES[detailOrder.status] ?? 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {STATUS_LABELS[detailOrder.status] ?? detailOrder.status}
                </span>
              </div>
            </div>

            {/* Tabla de productos */}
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
                  {detailItems.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-3 py-4 text-center text-slate-400">
                        Cargando...
                      </td>
                    </tr>
                  ) : (
                    detailItems.map((it) => (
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
                    ))
                  )}
                </tbody>
                <tfoot className="bg-slate-50">
                  <tr>
                    <td colSpan={3} className="px-3 py-2 text-right text-sm font-medium text-slate-600">
                      Total
                    </td>
                    <td className="px-3 py-2 text-right text-sm font-bold text-slate-900">
                      {detailOrder.total.toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={open}
        title="Nueva orden de compra"
        onClose={() => setOpen(false)}
        wide
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Número</label>
              <div className="flex gap-2">
                <input
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  required
                  className={`${inputCls} flex-1`}
                />
                <button
                  type="button"
                  onClick={() => setOrderNumber(genOrderNumber())}
                  title="Generar"
                  className="shrink-0 rounded-lg border border-slate-300 px-2.5 text-slate-500 hover:bg-slate-50 hover:text-blue"
                >
                  <Wand2 size={16} />
                </button>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Proveedor</label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className={`${inputCls} w-full`}
              >
                <option value="">Selecciona...</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.business_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Detalle de productos */}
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
                    <th className="px-2 py-2 text-center font-medium w-28">
                      P. Unit.
                    </th>
                    <th className="px-2 py-2 text-right font-medium w-24">
                      Subtotal
                    </th>
                    <th className="w-8" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lines.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-2 py-4 text-center text-slate-400"
                      >
                        Agrega productos a la orden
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
                              updateLine(i, {
                                quantity: Number(e.target.value) || 0,
                              })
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
                              updateLine(i, {
                                unit_price: Number(e.target.value) || 0,
                              })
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
                <tfoot className="bg-slate-50">
                  <tr>
                    <td
                      colSpan={3}
                      className="px-2 py-2 text-right text-sm font-medium text-slate-600"
                    >
                      Total
                    </td>
                    <td className="px-2 py-2 text-right text-sm font-bold text-slate-900">
                      {total.toFixed(2)}
                    </td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Notas</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notas (opcional)"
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
              {saving ? 'Guardando...' : 'Guardar orden'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

const inputCls =
  'rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue focus:border-transparent'

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-sm text-slate-700">{value}</p>
    </div>
  )
}
