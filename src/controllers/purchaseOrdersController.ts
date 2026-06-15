import { supabase } from '@/lib/supabase'
import type { Database } from '@/models/database.types'

export type PurchaseOrder = Database['public']['Tables']['purchase_orders']['Row']

// Orden de compra con el nombre del proveedor (join)
export type PurchaseOrderRow = PurchaseOrder & {
  suppliers: { business_name: string } | null
}

// Una línea del detalle (lo que se envía al crear)
export type OrderItem = {
  product_id: string
  quantity: number
  unit_price: number
  subtotal: number
}

// Lista las órdenes de compra con el nombre del proveedor
export async function getPurchaseOrders(): Promise<PurchaseOrderRow[]> {
  const { data, error } = await supabase
    .from('purchase_orders')
    .select('*, suppliers(business_name)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as PurchaseOrderRow[]
}

// Línea de la OC con datos del producto (para ver el detalle)
export type OrderItemRow =
  Database['public']['Tables']['purchase_order_details']['Row'] & {
    products: { name: string; code: string } | null
  }

export async function getOrderItems(orderId: string): Promise<OrderItemRow[]> {
  const { data, error } = await supabase
    .from('purchase_order_details')
    .select('*, products(name, code)')
    .eq('purchase_order_id', orderId)
  if (error) throw error
  return data as OrderItemRow[]
}

// Crea la orden (cabecera) + sus líneas (detalle)
export async function createPurchaseOrder(
  header: {
    order_number: string
    supplier_id: string
    notes: string | null
    total: number
  },
  items: OrderItem[],
): Promise<void> {
  const { data: userData } = await supabase.auth.getUser()
  const userId = userData.user?.id
  if (!userId) throw new Error('No hay sesión activa')

  // 1. Inserta la cabecera y recupera su id
  const { data: order, error } = await supabase
    .from('purchase_orders')
    .insert({ ...header, user_id: userId })
    .select('id')
    .single()
  if (error) throw error

  // 2. Inserta el detalle ligado a esa orden
  const details = items.map((it) => ({
    ...it,
    purchase_order_id: order.id,
  }))
  const { error: detailError } = await supabase
    .from('purchase_order_details')
    .insert(details)
  if (detailError) throw detailError
}
