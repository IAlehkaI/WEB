export type Role = 'user' | 'admin';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export function canEdit(role: Role | null | undefined): boolean {
  return role === 'user' || role === 'admin';
}

export function canDelete(role: Role | null | undefined): boolean {
  return role === 'admin';
}
