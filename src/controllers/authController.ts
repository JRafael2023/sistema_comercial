import { supabase } from '@/lib/supabase'

// Tipos de entrada (no son tablas; son los datos de los formularios)
export type Credentials = {
  email: string
  password: string
}

export type RegisterData = Credentials & {
  firstName: string
  lastName: string
}

// Inicia sesión con correo y contraseña (Supabase Auth devuelve un JWT)
export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

// Registra un nuevo usuario. El nombre va en la metadata (lo usa el trigger).
export async function signUp(
  email: string,
  password: string,
  firstName: string,
  lastName: string,
) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { first_name: firstName, last_name: lastName } },
  })
  if (error) throw error
  return data
}

// Cierra la sesión actual
export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

// Devuelve la sesión actual (si existe)
export async function getSession() {
  const { data } = await supabase.auth.getSession()
  return data.session
}
