import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  Boxes,
  Receipt,
  Truck,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { signOut } from '@/controllers/authController'
import { roleLabel } from '@/utils/roles'
import { InicioPage } from '@/pages/InicioPage'
import { UsuariosPage } from '@/pages/UsuariosPage'
import { ProductosPage } from '@/pages/ProductosPage'
import { ComprasPage } from '@/pages/ComprasPage'
import { InventarioPage } from '@/pages/InventarioPage'
import { FacturacionPage } from '@/pages/FacturacionPage'
import { DespachoPage } from '@/pages/DespachoPage'

type MenuItem = {
  key: string
  label: string
  icon: LucideIcon
}

const MENU: MenuItem[] = [
  { key: 'inicio', label: 'Inicio', icon: LayoutDashboard },
  { key: 'usuarios', label: 'Usuarios', icon: Users },
  { key: 'productos', label: 'Productos', icon: Package },
  { key: 'compras', label: 'Compras', icon: ShoppingCart },
  { key: 'inventario', label: 'Inventario', icon: Boxes },
  { key: 'facturacion', label: 'Facturación', icon: Receipt },
  { key: 'despacho', label: 'Despacho', icon: Truck },
]

export function DashboardPage() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const fullName = profile
    ? `${profile.first_name} ${profile.last_name}`.trim()
    : ''
  const initial =
    profile?.first_name?.charAt(0) || user?.email?.charAt(0) || 'U'
  const [active, setActive] = useState('inicio')
  const [collapsed, setCollapsed] = useState(false) // colapsar en escritorio
  const [mobileOpen, setMobileOpen] = useState(false) // abrir en móvil

  // El colapso es solo de escritorio: si el menú móvil está abierto, se ve expandido
  const showCollapsed = collapsed && !mobileOpen

  async function handleLogout() {
    await signOut()
    navigate('/login')
  }

  function selectModule(key: string) {
    setActive(key)
    setMobileOpen(false)
  }

  const activeLabel = MENU.find((m) => m.key === active)?.label ?? 'Inicio'

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Fondo oscuro al abrir el menú en móvil */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 bg-navy text-slate-300 flex flex-col transition-all duration-200 w-56
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:static lg:translate-x-0 ${collapsed ? 'lg:w-16' : 'lg:w-56'}`}
      >
        {/* Marca + colapsar */}
        <div
          className={`flex items-center h-16 border-b border-white/10 ${
            showCollapsed ? 'justify-center px-2' : 'gap-2 px-3'
          }`}
        >
          <img
            src="/logo.png"
            alt="Sistema Comercial"
            className="h-8 w-8 rounded-md object-contain shrink-0"
          />
          {!showCollapsed && (
            <span className="font-semibold text-white text-sm flex-1 truncate">
              Sistema Comercial
            </span>
          )}
          {/* Colapsar (escritorio, cuando expandido) */}
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              title="Colapsar"
              className="hidden lg:block text-slate-400 hover:text-white shrink-0"
            >
              <ChevronLeft size={18} />
            </button>
          )}
          {/* Cerrar (móvil) */}
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Expandir (escritorio, cuando colapsado) */}
        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            title="Expandir"
            className="hidden lg:flex justify-center py-2 border-b border-white/10 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <ChevronRight size={18} />
          </button>
        )}

        {/* Menú */}
        <nav className="flex-1 px-2 py-4 space-y-1">
          {MENU.map((item) => {
            const Icon = item.icon
            const isActive = active === item.key
            return (
              <button
                key={item.key}
                onClick={() => selectModule(item.key)}
                title={collapsed ? item.label : undefined}
                className={`relative w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                  showCollapsed ? 'lg:justify-center' : ''
                } ${
                  isActive
                    ? 'bg-white/10 text-white font-medium'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-blue-muted" />
                )}
                <Icon
                  size={18}
                  className={`shrink-0 ${isActive ? 'text-blue-muted' : ''}`}
                />
                {!showCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            )
          })}
        </nav>

        {/* Usuario */}
        <div className="border-t border-white/10 p-3">
          <div className={`flex items-center ${showCollapsed ? 'justify-center' : 'gap-3'}`}>
            <div className="h-9 w-9 rounded-full bg-blue flex items-center justify-center text-white text-sm font-medium uppercase shrink-0">
              {initial}
            </div>
            {!showCollapsed && (
              <>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">
                    {fullName || user?.email}
                  </p>
                  <p className="text-xs text-slate-400 truncate">
                    {roleLabel(profile?.role)}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  title="Cerrar sesión"
                  className="text-slate-400 hover:text-white shrink-0"
                >
                  <LogOut size={18} />
                </button>
              </>
            )}
          </div>
        </div>
      </aside>

      {/* Contenido */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center gap-3 px-4 lg:px-6">
          {/* Hamburguesa (móvil) */}
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden text-slate-600 hover:text-slate-900"
          >
            <Menu size={22} />
          </button>
          <h1 className="text-base font-semibold text-slate-800">{activeLabel}</h1>

          {/* Usuario actual */}
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden sm:block text-right leading-tight">
              <p className="text-sm font-medium text-slate-800">
                {fullName || user?.email}
              </p>
              <p className="text-xs text-blue">{roleLabel(profile?.role)}</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-blue flex items-center justify-center text-white text-sm font-semibold uppercase">
              {initial}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          {active === 'inicio' ? (
            <InicioPage />
          ) : active === 'usuarios' ? (
            <UsuariosPage />
          ) : active === 'productos' ? (
            <ProductosPage />
          ) : active === 'compras' ? (
            <ComprasPage />
          ) : active === 'inventario' ? (
            <InventarioPage />
          ) : active === 'facturacion' ? (
            <FacturacionPage />
          ) : active === 'despacho' ? (
            <DespachoPage />
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 lg:p-12 text-center">
              <h2 className="text-xl font-semibold text-slate-800">
                Módulo: {activeLabel}
              </h2>
              <p className="text-slate-500 mt-2">Este módulo está en construcción.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
