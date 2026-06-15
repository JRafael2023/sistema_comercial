import { supabase } from '@/lib/supabase'
import type { Database } from '@/models/database.types'

// Tipos del modelo auto-generado
export type Product = Database['public']['Tables']['products']['Row']
export type ProductInput = Database['public']['Tables']['products']['Insert']

// Lista todos los productos (más recientes primero)
export async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

// Crea un producto
export async function createProduct(input: ProductInput): Promise<void> {
  const { error } = await supabase.from('products').insert(input)
  if (error) throw error
}

// Actualiza un producto
export async function updateProduct(
  id: string,
  input: Partial<ProductInput>,
): Promise<void> {
  const { error } = await supabase.from('products').update(input).eq('id', id)
  if (error) throw error
}

// Activa o desactiva un producto
export async function setProductActive(
  id: string,
  active: boolean,
): Promise<void> {
  const { error } = await supabase.from('products').update({ active }).eq('id', id)
  if (error) throw error
}

// Sube una imagen al bucket 'products' y devuelve su URL pública
export async function uploadProductImage(file: File): Promise<string> {
  const ext = file.name.split('.').pop()
  const path = `${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('products').upload(path, file)
  if (error) throw error
  const { data } = supabase.storage.from('products').getPublicUrl(path)
  return data.publicUrl
}
