import { supabase } from '@/lib/supabase'
import type { Database } from '@/models/database.types'

export type Invoice = Database['public']['Tables']['invoices']['Row']

// Factura con el nombre del cliente (join)
export type InvoiceRow = Invoice & {
  clients: { full_name: string } | null
}

export type InvoiceItem = {
  product_id: string
  quantity: number
  unit_price: number
  subtotal: number
}

// Lista de facturas con el cliente
export async function getInvoices(): Promise<InvoiceRow[]> {
  const { data, error } = await supabase
    .from('invoices')
    .select('*, clients(full_name)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as InvoiceRow[]
}

// Línea de la factura con datos del producto (para ver el detalle)
export type InvoiceItemRow =
  Database['public']['Tables']['invoice_details']['Row'] & {
    products: { name: string; code: string } | null
  }

export async function getInvoiceItems(invoiceId: string): Promise<InvoiceItemRow[]> {
  const { data, error } = await supabase
    .from('invoice_details')
    .select('*, products(name, code)')
    .eq('invoice_id', invoiceId)
  if (error) throw error
  return data as InvoiceItemRow[]
}

// Crea la factura (cabecera) + sus líneas (detalle). No mueve stock (eso es en Despacho).
export async function createInvoice(
  header: {
    invoice_number: string
    client_id: string
    subtotal: number
    tax: number
    total: number
  },
  items: InvoiceItem[],
): Promise<void> {
  const { data: userData } = await supabase.auth.getUser()
  const userId = userData.user?.id
  if (!userId) throw new Error('No hay sesión activa')

  const { data: invoice, error } = await supabase
    .from('invoices')
    .insert({ ...header, user_id: userId })
    .select('id')
    .single()
  if (error) throw error

  const details = items.map((it) => ({ ...it, invoice_id: invoice.id }))
  const { error: detailError } = await supabase
    .from('invoice_details')
    .insert(details)
  if (detailError) throw detailError
}
