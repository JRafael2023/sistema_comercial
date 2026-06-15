import { supabase } from '@/lib/supabase'

// Resumen de cantidades para el dashboard de Inicio
export type DashboardStats = {
  products: number
  clients: number
  suppliers: number
  purchaseOrders: number
  invoices: number
  dispatches: number
  lowStock: number
}

// Trae los conteos de cada tabla (head: true = solo el conteo, sin datos)
export async function getDashboardStats(): Promise<DashboardStats> {
  const [products, clients, suppliers, purchaseOrders, invoices, dispatches, lowStock] =
  //usamos Promise.all para que todas las consultas se ejecuten en paralelo y nos devuelva el conteo exacto sin que traiga los datos 
    await Promise.all([
      //usamos exact para que nos devuelva el conteo exacto sin que traiga los datos 
      supabase.from('products').select('*', { count: 'exact', head: true }),
      supabase.from('clients').select('*', { count: 'exact', head: true }),
      supabase.from('suppliers').select('*', { count: 'exact', head: true }),
      supabase.from('purchase_orders').select('*', { count: 'exact', head: true }),
      supabase.from('invoices').select('*', { count: 'exact', head: true }),
      supabase.from('dispatches').select('*', { count: 'exact', head: true }),
      supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .lt('stock', 10),
    ])

  return {
    products: products.count ?? 0,
    clients: clients.count ?? 0,
    suppliers: suppliers.count ?? 0,
    purchaseOrders: purchaseOrders.count ?? 0,
    invoices: invoices.count ?? 0,
    dispatches: dispatches.count ?? 0,
    lowStock: lowStock.count ?? 0,
  }
}

// Datos extra para enriquecer el dashboard
export type RecentInvoice = {
  id: string
  invoice_number: string
  total: number
  invoice_date: string
  clients: { full_name: string } | null
}
export type RecentOrder = {
  id: string
  order_number: string
  total: number
  order_date: string
  status: string
  suppliers: { business_name: string } | null
}
export type LowStockProduct = {
  id: string
  code: string
  name: string
  stock: number
}
export type DashboardExtras = {
  totalSales: number
  totalPurchases: number
  recentInvoices: RecentInvoice[]
  recentOrders: RecentOrder[]
  lowStockProducts: LowStockProduct[]
}

export async function getDashboardExtras(): Promise<DashboardExtras> {
  const [invoices, orders, recentInvoices, recentOrders, lowStock] =
    await Promise.all([
      supabase.from('invoices').select('total'),
      supabase.from('purchase_orders').select('total'),
      supabase
        .from('invoices')
        .select('id, invoice_number, total, invoice_date, clients(full_name)')
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('purchase_orders')
        .select('id, order_number, total, order_date, status, suppliers(business_name)')
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('products')
        .select('id, code, name, stock')
        .lt('stock', 10)
        .order('stock', { ascending: true })
        .limit(5),
    ])

  const totalSales = (invoices.data ?? []).reduce((s, r) => s + r.total, 0)
  const totalPurchases = (orders.data ?? []).reduce((s, r) => s + r.total, 0)

  return {
    totalSales,
    totalPurchases,
    recentInvoices: (recentInvoices.data ?? []) as RecentInvoice[],
    recentOrders: (recentOrders.data ?? []) as RecentOrder[],
    lowStockProducts: (lowStock.data ?? []) as LowStockProduct[],
  }
}
