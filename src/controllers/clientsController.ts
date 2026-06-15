import { supabase } from '@/lib/supabase'
import type { Database } from '@/models/database.types'

export type Client = Database['public']['Tables']['clients']['Row']
export type ClientInput = Database['public']['Tables']['clients']['Insert']

export async function getClients(): Promise<Client[]> {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createClient(input: ClientInput): Promise<void> {
  const { error } = await supabase.from('clients').insert(input)
  if (error) throw error
}

export async function updateClient(
  id: string,
  input: Partial<ClientInput>,
): Promise<void> {
  const { error } = await supabase.from('clients').update(input).eq('id', id)
  if (error) throw error
}

export async function setClientActive(
  id: string,
  active: boolean,
): Promise<void> {
  const { error } = await supabase.from('clients').update({ active }).eq('id', id)
  if (error) throw error
}
