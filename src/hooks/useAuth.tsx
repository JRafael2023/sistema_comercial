import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/models/database.types'

// El perfil es un subconjunto de la fila de la tabla users (modelo auto-generado)
type Profile = Pick<
  Database['public']['Tables']['users']['Row'],
  'first_name' | 'last_name' | 'role'
>

type AuthContextType = {
  session: Session | null
  user: User | null
  profile: Profile | null
  loading: boolean
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  profile: null,
  loading: true,
})

// Provee la sesión y el perfil (nombre + rol) a toda la app
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Sesión inicial
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    // Escucha login / logout / refresh
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  // Carga el perfil (nombre + rol) desde la tabla users
  useEffect(() => {
    const userId = session?.user?.id
    if (!userId) {
      setProfile(null)
      return
    }
    supabase
      .from('users')
      .select('first_name, last_name, role')
      .eq('id', userId)
      .single()
      .then(({ data }) => setProfile((data as Profile) ?? null))
  }, [session?.user?.id])

  return (
    <AuthContext.Provider
      value={{ session, user: session?.user ?? null, profile, loading }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
