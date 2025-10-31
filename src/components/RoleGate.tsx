import { ReactNode } from 'react'
import { useAppSelector } from '../hooks'

export default function RoleGate({ allow, children }: { allow: Array<'Admin' | 'Manager' | 'Employee'>; children: ReactNode }) {
  const role = useAppSelector((s) => s.auth.user?.role)
  if (!role) return null
  return allow.includes(role) ? <>{children}</> : null
}
