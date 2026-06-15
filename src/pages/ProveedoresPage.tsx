import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Search, Plus, Pencil, Power } from 'lucide-react'
import { Modal } from '@/components/Modal'
import {
  getSuppliers,
  createSupplier,
  updateSupplier,
  setSupplierActive,
  type Supplier,
} from '@/controllers/suppliersController'

type FormState = {
  business_name: string
  document_type: string
  document_number: string
  email: string
  phone: string
  address: string
}

const EMPTY: FormState = {
  business_name: '',
  document_type: 'DNI',
  document_number: '',
  email: '',
  phone: '',
  address: '',
}

// Longitud de documento según el tipo (Perú: DNI 8, RUC 11)
const DOC_LENGTH: Record<string, number> = { DNI: 8, RUC: 11 }

export function ProveedoresPage() {
  const [items, setItems] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Supplier | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    getSuppliers()
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return items
    return items.filter(
      (s) =>
        s.business_name.toLowerCase().includes(q) ||
        s.document_number.toLowerCase().includes(q),
    )
  }, [items, query])

  function openNew() {
    setEditing(null)
    setForm(EMPTY)
    setError('')
    setOpen(true)
  }

  function openEdit(s: Supplier) {
    setEditing(s)
    setForm({
      business_name: s.business_name,
      document_type: s.document_type,
      document_number: s.document_number,
      email: s.email ?? '',
      phone: s.phone ?? '',
      address: s.address ?? '',
    })
    setError('')
    setOpen(true)
  }

  function set(field: keyof FormState, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    // Validaciones
    const docLen = DOC_LENGTH[form.document_type] ?? 8
    if (!form.business_name.trim()) {
      return setError('La razón social es obligatoria.')
    }
    if (!/^\d+$/.test(form.document_number) || form.document_number.length !== docLen) {
      return setError(`El ${form.document_type} debe tener ${docLen} dígitos numéricos.`)
    }
    if (!/^\d{9}$/.test(form.phone)) {
      return setError('El teléfono debe tener 9 dígitos.')
    }

    setSaving(true)
    try {
      const payload = {
        business_name: form.business_name.trim(),
        document_type: form.document_type,
        document_number: form.document_number,
        email: form.email || null,
        phone: form.phone,
        address: form.address || null, // dirección opcional (puede ser null)
      }
      if (editing) await updateSupplier(editing.id, payload)
      else await createSupplier(payload)
      setOpen(false)
      load()
    } catch {
      setError('No se pudo guardar. ¿Documento duplicado?')
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(s: Supplier) {
    await setSupplierActive(s.id, !s.active)
    setItems((prev) =>
      prev.map((x) => (x.id === s.id ? { ...x, active: !s.active } : x)),
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="relative max-w-xs flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar proveedor..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue focus:border-transparent"
          />
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 rounded-lg bg-blue px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-deep transition"
        >
          <Plus size={18} />
          Nuevo proveedor
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Razón social</th>
              <th className="px-4 py-3 font-medium">Tipo</th>
              <th className="px-4 py-3 font-medium">Documento</th>
              <th className="px-4 py-3 font-medium">Correo</th>
              <th className="px-4 py-3 font-medium">Teléfono</th>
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
                  No hay proveedores
                </td>
              </tr>
            ) : (
              filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {s.business_name}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      {s.document_type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{s.document_number}</td>
                  <td className="px-4 py-3 text-slate-600">{s.email || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{s.phone || '—'}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        s.active
                          ? 'bg-green-100 text-green-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {s.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(s)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                      >
                        <Pencil size={14} />
                        Editar
                      </button>
                      <button
                        onClick={() => toggleActive(s)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                          s.active
                            ? 'border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200'
                            : 'border-green-200 text-green-700 hover:bg-green-50'
                        }`}
                      >
                        <Power size={14} />
                        {s.active ? 'Desactivar' : 'Activar'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={open}
        title={editing ? 'Editar proveedor' : 'Nuevo proveedor'}
        onClose={() => setOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Razón social">
            <input
              value={form.business_name}
              onChange={(e) => set('business_name', e.target.value)}
              required
              placeholder="Ej. Empresa S.A.C"
              className={inputCls}
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Tipo doc.">
              <select
                value={form.document_type}
                onChange={(e) => set('document_type', e.target.value)}
                className={inputCls}
              >
                <option value="DNI">DNI</option>
                <option value="RUC">RUC</option>
              </select>
            </Field>
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-medium text-slate-700">
                Número de documento
              </label>
              <input
                value={form.document_number}
                onChange={(e) =>
                  set('document_number', e.target.value.replace(/\D/g, ''))
                }
                inputMode="numeric"
                maxLength={DOC_LENGTH[form.document_type]}
                placeholder={
                  form.document_type === 'RUC' ? '11 dígitos' : '8 dígitos'
                }
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Teléfono">
              <input
                value={form.phone}
                onChange={(e) => set('phone', e.target.value.replace(/\D/g, ''))}
                inputMode="numeric"
                maxLength={9}
                placeholder="999999999"
                className={inputCls}
              />
            </Field>
            <Field label="Correo">
              <input
                type="email"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                placeholder="correo@ejemplo.com"
                className={inputCls}
              />
            </Field>
          </div>

          <Field label="Dirección (opcional)">
            <input
              value={form.address}
              onChange={(e) => set('address', e.target.value)}
              placeholder="Av. / Jr. ..."
              className={inputCls}
            />
          </Field>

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

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium text-slate-700">{label}</label>
      {children}
    </div>
  )
}
