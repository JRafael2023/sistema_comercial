import { supabase } from '@/lib/supabase'
import type { Database } from '@/models/database.types'

// El tipo viene del modelo auto-generado (fila de la tabla users)
export type User = Database['public']['Tables']['users']['Row']

// Lista todos los usuarios (más recientes primero)
export async function getUsers(): Promise<User[]> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

// Cambia el rol de un usuario
export async function updateUserRole(id: string, role: string): Promise<void> {
  const { error } = await supabase.from('users').update({ role }).eq('id', id)
  if (error) throw error
}

// Activa o desactiva un usuario
export async function setUserActive(id: string, active: boolean): Promise<void> {
  const { error } = await supabase.from('users').update({ active }).eq('id', id)
  if (error) throw error
}
