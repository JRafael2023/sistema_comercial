import { supabase } from '@/lib/supabase'
import type { Database } from '@/models/database.types'

export type Reception = Database['public']['Tables']['receptions']['Row']

// Recepción con la OC, su proveedor y las cantidades recibidas (joins)
export type ReceptionRow = Reception & {
  purchase_orders: {
    order_number: string
    suppliers: { business_name: string } | null
  } | null
  reception_details: { quantity_received: number }[]
}

// Orden de compra disponible para recibir (con proveedor)
export type ReceivableOrder =
  Database['public']['Tables']['purchase_orders']['Row'] & {
    suppliers: { business_name: string } | null
  }

// Línea de la OC con datos del producto
export type OrderDetailRow =
  Database['public']['Tables']['purchase_order_details']['Row'] & {
    products: { name: string; code: string } | null
  }

// Lista de recepciones
export async function getReceptions(): Promise<ReceptionRow[]> {
  const { data, error } = await supabase
    .from('receptions')
    .select(
      '*, purchase_orders(order_number, suppliers(business_name)), reception_details(quantity_received)',
    )
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as ReceptionRow[]
}

// Órdenes de compra que aún se pueden recibir (pendientes o parciales)
export async function getReceivableOrders(): Promise<ReceivableOrder[]> {
  const { data, error } = await supabase
    .from('purchase_orders')
    .select('*, suppliers(business_name)')
    .in('status', ['pending', 'partial'])
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as ReceivableOrder[]
}

// Detalle (productos pedidos) de una orden de compra
export async function getOrderDetails(orderId: string): Promise<OrderDetailRow[]> {
  const { data, error } = await supabase
    .from('purchase_order_details')
    .select('*, products(name, code)')
    .eq('purchase_order_id', orderId)
  if (error) throw error
  return data as OrderDetailRow[]
}

// Movimiento de stock con el nombre del producto (historial / kardex)
export type StockMovementRow =
  Database['public']['Tables']['stock_movements']['Row'] & {
    products: { name: string; code: string } | null
  }

export async function getStockMovements(): Promise<StockMovementRow[]> {
  const { data, error } = await supabase
    .from('stock_movements')
    .select('*, products(name, code)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as StockMovementRow[]
}

// Registra la recepción (llama a la función que hace todo de forma atómica)
export async function createReception(
  orderId: string,
  receptionNumber: string,
  notes: string | null,
  items: { product_id: string; quantity_received: number }[],
): Promise<void> {
  const { error } = await supabase.rpc('receive_purchase_order', {
    p_order_id: orderId,
    p_reception_number: receptionNumber,
    p_notes: notes,
    p_items: items,
  })
  if (error) throw error
}
