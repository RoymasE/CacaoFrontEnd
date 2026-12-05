import { Injectable } from '@angular/core';
import { AuthResponse } from './api';

const TOKEN_KEY = 'cacao_token';
const NAME_KEY = 'cacao_nombre';
const ROLE_KEY = 'cacao_rol';

@Injectable({ providedIn: 'root' })
export class AuthService {
  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  get username(): string {
    return localStorage.getItem(NAME_KEY) || '';
  }

  get role(): string {
    return localStorage.getItem(ROLE_KEY) || '';
  }

  setSession(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(NAME_KEY, res.nombreCompleto || res.username);
    localStorage.setItem(ROLE_KEY, res.rol);
  }

  updateProfile(name: string, role?: string): void {
    if (name) localStorage.setItem(NAME_KEY, name);
    if (role) localStorage.setItem(ROLE_KEY, role);
  }

  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(NAME_KEY);
    localStorage.removeItem(ROLE_KEY);
  }

  isTokenExpired(token: string | null = this.token): boolean {
    if (!token) return true;
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return false;
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));
      if (!payload?.exp) return false;
      return Date.now() >= payload.exp * 1000;
    } catch {
      return true;
    }
  }

  isAuthenticated(): boolean {
    const t = this.token;
    if (!t) return false;
    if (this.isTokenExpired(t)) {
      this.clearSession();
      return false;
    }
    return true;
  }
}
