// Nombres legibles para los roles del sistema
export const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrador',
  purchase: 'Comprador',
  warehouse: 'Almacenero',
}

// Lista de roles válidos (para selectores)
export const ROLES = Object.keys(ROLE_LABELS)

export function roleLabel(role?: string | null): string {
  if (!role) return ''
  return ROLE_LABELS[role] ?? role
}
