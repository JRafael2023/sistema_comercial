import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/models/database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Faltan las variables de entorno de Supabase. Revisa tu archivo .env')
}

// Cliente único de Supabase, tipado con el modelo (auto-generado) de la BD.
// Así el CRUD tiene autocompletado y validación de tipos en todas las tablas.
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)
