import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { Search, Plus, Pencil, Package, Wand2, Power } from 'lucide-react'
import { Modal } from '@/components/Modal'
import {
  getProducts,
  createProduct,
  updateProduct,
  setProductActive,
  uploadProductImage,
  type Product,
} from '@/controllers/productsController'

type FormState = {
  code: string
  name: string
  description: string
  purchase_price: string
  sale_price: string
  stock: string
}

const EMPTY: FormState = {
  code: '',
  name: '',
  description: '',
  purchase_price: '',
  sale_price: '',
  stock: '',
}

// Genera un código de producto: P-XXXXX (5 caracteres aleatorios)
function generateCode(): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase()
  return `P-${rand}`
}

export function ProductosPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    getProducts()
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q),
    )
  }, [products, query])

  function openNew() {
    setEditing(null)
    setForm(EMPTY)
    setImageFile(null)
    setImagePreview(null)
    setError('')
    setOpen(true)
  }

  function openEdit(p: Product) {
    setEditing(p)
    setForm({
      code: p.code,
      name: p.name,
      description: p.description ?? '',
      purchase_price: String(p.purchase_price),
      sale_price: String(p.sale_price),
      stock: String(p.stock),
    })
    setImageFile(null)
    setImagePreview(p.image_url)
    setError('')
    setOpen(true)
  }

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  function set(field: keyof FormState, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      let imageUrl = editing?.image_url ?? null
      if (imageFile) imageUrl = await uploadProductImage(imageFile)

      const payload = {
        code: form.code,
        name: form.name,
        description: form.description || null,
        purchase_price: Number(form.purchase_price) || 0,
        sale_price: Number(form.sale_price) || 0,
        stock: Number(form.stock) || 0,
        image_url: imageUrl,
      }

      if (editing) await updateProduct(editing.id, payload)
      else await createProduct(payload)

      setOpen(false)
      load()
    } catch {
      setError('No se pudo guardar. Revisa los datos (¿código duplicado?).')
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(p: Product) {
    await setProductActive(p.id, !p.active)
    setProducts((prev) =>
      prev.map((x) => (x.id === p.id ? { ...x, active: !p.active } : x)),
    )
  }

  return (
    <div className="space-y-4">
      {/* Barra superior: buscador + nuevo */}
      <div className="flex items-center justify-between gap-3">
        <div className="relative max-w-xs flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar producto..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue focus:border-transparent"
          />
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 rounded-lg bg-blue px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-deep transition"
        >
          <Plus size={18} />
          Nuevo producto
        </button>
      </div>

      {/* Tabla */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Producto</th>
              <th className="px-4 py-3 font-medium">Código</th>
              <th className="px-4 py-3 font-medium">P. Compra</th>
              <th className="px-4 py-3 font-medium">P. Venta</th>
              <th className="px-4 py-3 font-medium">Stock</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                  Cargando...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                  No hay productos. Crea el primero con "Nuevo producto".
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {p.image_url ? (
                        <img
                          src={p.image_url}
                          alt={p.name}
                          className="h-10 w-10 rounded-lg object-cover border border-slate-200"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                          <Package size={18} />
                        </div>
                      )}
                      <span className="font-medium text-slate-800">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{p.code}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {p.purchase_price.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {p.sale_price.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{p.stock}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        p.active
                          ? 'bg-green-100 text-green-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {p.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                      >
                        <Pencil size={14} />
                        Editar
                      </button>
                      <button
                        onClick={() => toggleActive(p)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                          p.active
                            ? 'border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200'
                            : 'border-green-200 text-green-700 hover:bg-green-50'
                        }`}
                      >
                        {p.active ? (
                          <>
                            <Power size={14} />
                            Desactivar
                          </>
                        ) : (
                          <>
                            <Power size={14} />
                            Activar
                          </>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal crear / editar */}
      <Modal
        open={open}
        title={editing ? 'Editar producto' : 'Nuevo producto'}
        onClose={() => setOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Imagen */}
          <div className="flex items-center gap-4">
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="preview"
                className="h-16 w-16 rounded-lg object-cover border border-slate-200"
              />
            ) : (
              <div className="h-16 w-16 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                <Package size={22} />
              </div>
            )}
            <label className="text-sm text-blue cursor-pointer hover:underline">
              Subir imagen
              <input
                type="file"
                accept="image/*"
                onChange={onFile}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Código">
              <div className="flex gap-2">
                <input
                  value={form.code}
                  onChange={(e) => set('code', e.target.value)}
                  required
                  placeholder="P-..."
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() => set('code', generateCode())}
                  title="Generar código"
                  className="shrink-0 rounded-lg border border-slate-300 px-2.5 text-slate-500 hover:bg-slate-50 hover:text-blue"
                >
                  <Wand2 size={16} />
                </button>
              </div>
            </Field>
            <Field label="Nombre">
              <input
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                required
                placeholder="Ej. Cuaderno A4"
                className={inputCls}
              />
            </Field>
          </div>

          <Field label="Descripción">
            <textarea
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              rows={2}
              placeholder="Descripción del producto (opcional)"
              className={inputCls}
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="P. Compra">
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.purchase_price}
                onChange={(e) => set('purchase_price', e.target.value)}
                placeholder="0.00"
                className={inputCls}
              />
            </Field>
            <Field label="P. Venta">
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.sale_price}
                onChange={(e) => set('sale_price', e.target.value)}
                placeholder="0.00"
                className={inputCls}
              />
            </Field>
            <Field label="Stock">
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => set('stock', e.target.value)}
                placeholder="0"
                className={inputCls}
              />
            </Field>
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
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

const inputCls =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue focus:border-transparent'

function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium text-slate-700">{label}</label>
      {children}
    </div>
  )
}
