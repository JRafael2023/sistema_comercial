import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuthActions } from '@/hooks/useAuthActions'

export function RegisterPage() {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const { loading, error, register } = useAuthActions()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    await register({ email, password, firstName, lastName })
  }

  return (
    <div className="min-h-screen flex bg-white">

       {/* Panel derecho - marca */}
       <div className="hidden lg:flex w-1/3 bg-navy flex-col justify-center p-12 text-white">
        <h2 className="text-3xl font-bold leading-tight">
          Únete y empieza<br />a gestionar hoy
        </h2>
        <p className="mt-4 text-slate-300 max-w-md">
          Crea tu cuenta y administra todo el ciclo comercial: compras,
          inventario, ventas y despacho.
        </p>
        <div className="flex flex-wrap gap-2 mt-8">
          {['Productos', 'Compras', 'Inventario', 'Facturación', 'Despacho'].map((t) => (
            <span
              key={t}
              className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-sm text-slate-200"
            >
              {t}
            </span>
          ))}
        </div>
        <p className="text-xs text-slate-500 mt-12">© 2026 Sistema Comercial</p>
      </div>
      {/* Panel izquierdo - formulario */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 mb-10">
            <img
              src="/logo.png"
              alt="Sistema Comercial"
              className="h-9 w-9 rounded-lg object-contain"
            />
            <span className="font-semibold text-slate-900">Sistema Comercial</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900">Crea tu cuenta</h1>
          <p className="text-sm text-slate-500 mt-1 mb-8">
            Completa tus datos para registrarte
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Nombre</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  autoFocus
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue focus:border-transparent transition"
                  placeholder="Juan"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Apellido</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue focus:border-transparent transition"
                  placeholder="Pérez"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Correo</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue focus:border-transparent transition"
                placeholder="correo@ejemplo.com"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Contraseña</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue focus:border-transparent transition"
                  placeholder="Mínimo 6 caracteres"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue text-white font-medium py-2.5 hover:bg-blue-deep disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </form>

          <p className="text-sm text-slate-500 text-center mt-6">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="font-medium text-blue hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>

     
    </div>
  )
}
