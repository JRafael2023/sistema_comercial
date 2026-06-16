import { Routes, Route, Navigate } from 'react-router-dom'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { InicioPage } from '@/pages/InicioPage'
import { UsuariosPage } from '@/pages/UsuariosPage'
import { ProductosPage } from '@/pages/ProductosPage'
import { ComprasPage } from '@/pages/ComprasPage'
import { InventarioPage } from '@/pages/InventarioPage'
import { FacturacionPage } from '@/pages/FacturacionPage'
import { DespachoPage } from '@/pages/DespachoPage'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Layout protegido: cada módulo es su propia ruta y se pinta en el <Outlet/> */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      >
        <Route index element={<InicioPage />} />
        <Route path="usuarios" element={<UsuariosPage />} />
        <Route path="productos" element={<ProductosPage />} />
        <Route path="compras" element={<ComprasPage />} />
        <Route path="inventario" element={<InventarioPage />} />
        <Route path="facturacion" element={<FacturacionPage />} />
        <Route path="despacho" element={<DespachoPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
