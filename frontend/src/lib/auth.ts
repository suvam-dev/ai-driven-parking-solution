// =============================================================================
// Auth Utilities — UrbanFlow
// =============================================================================

import Cookies from 'js-cookie';
import { API_URL } from './config';

const TOKEN_KEY = 'token';
const USERNAME_KEY = 'username';

// ---------------------------------------------------------------------------
// Token helpers
// ---------------------------------------------------------------------------

export function getToken(): string | undefined {
  return Cookies.get(TOKEN_KEY);
}

export function setToken(token: string): void {
  Cookies.set(TOKEN_KEY, token, { expires: 1, sameSite: 'strict' });
}

export function removeToken(): void {
  Cookies.remove(TOKEN_KEY);
  Cookies.remove(USERNAME_KEY);
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

export function getUsername(): string {
  return Cookies.get(USERNAME_KEY) || 'User';
}

export function setUsername(username: string): void {
  Cookies.set(USERNAME_KEY, username, { expires: 1, sameSite: 'strict' });
}

// ---------------------------------------------------------------------------
// API calls
// ---------------------------------------------------------------------------

export interface AuthError {
  detail: string;
}

export async function loginUser(username: string, password: string): Promise<string> {
  // Dummy login: accept any credentials and return a fake token
  return `dummy-token-for-${username}`;
}

export async function registerUser(username: string, password: string): Promise<void> {
  // Dummy register: silently succeed for any credentials
  return Promise.resolve();
}

