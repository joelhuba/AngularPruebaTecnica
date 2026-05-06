import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class JwtService {
  decodeToken<T = Record<string, unknown>>(token: string): T | null {
    const payload = token.split('.')[1];

    if (!payload) {
      return null;
    }

    const decodedPayload = this.decodeBase64Url(payload);

    if (!decodedPayload) {
      return null;
    }

    try {
      return JSON.parse(decodedPayload) as T;
    } catch {
      return null;
    }
  }

  getExpirationDate(token: string): Date | null {
    const payload = this.decodeToken<{ exp?: number }>(token);

    if (!payload?.exp) {
      return null;
    }

    return new Date(payload.exp * 1000);
  }

  isTokenExpired(token: string, offsetSeconds = 0): boolean {
    const expirationDate = this.getExpirationDate(token);

    if (!expirationDate) {
      return true;
    }

    return expirationDate.getTime() <= Date.now() + offsetSeconds * 1000;
  }

  private decodeBase64Url(value: string): string | null {
    if (typeof globalThis.atob !== 'function') {
      return null;
    }

    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');

    try {
      const binary = globalThis.atob(padded);
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));

      return new TextDecoder().decode(bytes);
    } catch {
      return null;
    }
  }
}
