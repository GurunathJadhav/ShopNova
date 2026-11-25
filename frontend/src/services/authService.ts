import type {
  AuthUser,
  LoginPayload,
  SignupPayload,
  UpdateProfilePayload,
} from '../types/auth';
import { AUTH_USER_KEY } from './cartStorage';

function persistAuthMarker(user: AuthUser | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (user) {
      window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(AUTH_USER_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string };
    return body?.message || fallback;
  } catch {
    return fallback;
  }
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const res = await fetch('/api/auth/me', {
    credentials: 'include',
  });
  if (!res.ok) {
    persistAuthMarker(null);
    return null;
  }
  const user = (await res.json()) as AuthUser;
  persistAuthMarker(user);
  return user;
}

export async function signupUser(payload: SignupPayload): Promise<AuthUser> {
  const res = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Unable to create account.'));
  }
  const user = (await res.json()) as AuthUser;
  persistAuthMarker(user);
  return user;
}

export async function loginUser(payload: LoginPayload): Promise<AuthUser> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Invalid email or password.'));
  }
  const user = (await res.json()) as AuthUser;
  persistAuthMarker(user);
  return user;
}

export async function updateUserProfile(payload: UpdateProfilePayload): Promise<AuthUser> {
  const res = await fetch('/api/auth/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Unable to update profile.'));
  }
  const user = (await res.json()) as AuthUser;
  persistAuthMarker(user);
  return user;
}

export async function logoutUser(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  });
  persistAuthMarker(null);
}
