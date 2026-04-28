import { v4 as uuidv4 } from 'uuid';
import type { User, Session } from '@/types/auth';
import { getUsers, saveUsers, saveSession, clearSession } from './storage';

export function signUp(email: string, password: string): { ok: boolean; error?: string; session?: Session } {
  const users = getUsers();
  if (users.find(u => u.email === email)) {
    return { ok: false, error: 'User already exists' };
  }
  const user: User = {
    id: uuidv4(),
    email,
    password,
    createdAt: new Date().toISOString(),
  };
  saveUsers([...users, user]);
  const session: Session = { userId: user.id, email: user.email };
  saveSession(session);
  return { ok: true, session };
}

export function logIn(email: string, password: string): { ok: boolean; error?: string; session?: Session } {
  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    return { ok: false, error: 'Invalid email or password' };
  }
  const session: Session = { userId: user.id, email: user.email };
  saveSession(session);
  return { ok: true, session };
}

export function logOut(): void {
  clearSession();
}
