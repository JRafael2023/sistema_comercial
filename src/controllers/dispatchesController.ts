import { supabase } from '@/lib/supabase'
import type { Database } from '@/models/database.types'

export type Dispatch = Database['public']['Tables']['dispatches']['Row']

// Despacho con la factura y su cliente (joins)
export type DispatchRow = Dispatch & {
  invoices: {
    invoice_number: string
    clients: { full_name: string } | null
  } | null
}

// Factura disponible para despachar (emitida, aún no despachada)
export type DispatchableInvoice =
  Database['public']['Tables']['invoices']['Row'] & {
    clients: { full_name: string } | null
  }

export async function getDispatches(): Promise<DispatchRow[]> {
  const { data, error } = await supabase
    .from('dispatches')
    .select('*, invoices(invoice_number, clients(full_name))')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as DispatchRow[]
}

// Facturas emitidas que todavía no se han despachado
export async function getDispatchableInvoices(): Promise<DispatchableInvoice[]> {
  const { data, error } = await supabase
    .from('invoices')
    .select('*, clients(full_name)')
    .eq('status', 'issued')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as DispatchableInvoice[]
}

// Registra el despacho (baja stock de forma atómica con la función de la BD)
export async function createDispatch(
  invoiceId: string,
  dispatchNumber: string,
  deliveryAddress: string,
  carrier: string | null,
): Promise<void> {
  const { error } = await supabase.rpc('dispatch_invoice', {
    p_invoice_id: invoiceId,
    p_dispatch_number: dispatchNumber,
    p_delivery_address: deliveryAddress,
    p_carrier: carrier,
  })
  if (error) throw error
}

// Cambia el estado de entrega
export async function updateDispatchStatus(
  id: string,
  status: string,
): Promise<void> {
  const { error } = await supabase
    .from('dispatches')
    .update({ status })
    .eq('id', id)
  if (error) throw error
}
