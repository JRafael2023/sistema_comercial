import { supabase } from '@/lib/supabase'
import type { Database } from '@/models/database.types'

export type Supplier = Database['public']['Tables']['suppliers']['Row']
export type SupplierInput = Database['public']['Tables']['suppliers']['Insert']

export async function getSuppliers(): Promise<Supplier[]> {
  const { data, error } = await supabase
    .from('suppliers')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createSupplier(input: SupplierInput): Promise<void> {
  const { error } = await supabase.from('suppliers').insert(input)
  if (error) throw error
}

export async function updateSupplier(
  id: string,
  input: Partial<SupplierInput>,
): Promise<void> {
  const { error } = await supabase.from('suppliers').update(input).eq('id', id)
  if (error) throw error
}

export async function setSupplierActive(
  id: string,
  active: boolean,
): Promise<void> {
  const { error } = await supabase.from('suppliers').update({ active }).eq('id', id)
  if (error) throw error
}
