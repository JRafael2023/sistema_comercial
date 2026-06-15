import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signIn, signUp, signOut } from '@/controllers/authController'
import type { Credentials, RegisterData } from '@/controllers/authController'

// ===== CONTROLADOR del feature de autenticación =====
// Orquesta la lógica (estado de carga, errores, navegación) y llama a los
// servicios. La Vista (páginas) solo usa este hook, sin lógica propia.
export function useAuthActions() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function login({ email, password }: Credentials) {
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
      navigate('/')
    } catch {
      setError('Correo o contraseña incorrectos')
    } finally {
      setLoading(false)
    }
  }

  async function register({ email, password, firstName, lastName }: RegisterData) {
    setError('')
    setLoading(true)
    try {
      const data = await signUp(email, password, firstName, lastName)
      navigate(data.session ? '/' : '/login')
    } catch {
      setError('No se pudo crear la cuenta. ¿El correo ya existe?')
    } finally {
      setLoading(false)
    }
  }

  async function logout() {
    await signOut()
    navigate('/login')
  }

  return { loading, error, login, register, logout }
}
