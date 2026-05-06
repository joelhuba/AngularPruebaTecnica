import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import {
  EstudianteSesion,
  JwtEstudiantePayload,
} from '../models/auth-session.model';
import { JwtService } from './jwt.service';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private readonly jwtService = inject(JwtService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly tokenKey = 'pruebaTecnica.token';
  private readonly expirationKey = 'pruebaTecnica.tokenExpiration';

  saveToken(token: string, expiraEn?: string): void {
    if (!this.isBrowser) {
      return;
    }

    localStorage.setItem(this.tokenKey, token);

    if (expiraEn) {
      localStorage.setItem(this.expirationKey, expiraEn);
    }
  }

  getToken(): string | null {
    if (!this.isBrowser) {
      return null;
    }

    return localStorage.getItem(this.tokenKey);
  }

  getExpirationDate(): Date | null {
    const token = this.getToken();

    if (!token) {
      return null;
    }

    const tokenExpiration = this.jwtService.getExpirationDate(token);

    if (tokenExpiration) {
      return tokenExpiration;
    }

    const storedExpiration = this.getStoredExpiration();
    return storedExpiration ? new Date(storedExpiration) : null;
  }

  hasValidToken(): boolean {
    const token = this.getToken();

    if (!token) {
      return false;
    }

    const expirationDate = this.getExpirationDate();

    if (!expirationDate || expirationDate.getTime() <= Date.now()) {
      this.clear();
      return false;
    }

    return true;
  }

  getEstudianteSesion(): EstudianteSesion | null {
    const token = this.getToken();

    if (!token || !this.hasValidToken()) {
      return null;
    }

    const payload = this.jwtService.decodeToken<JwtEstudiantePayload>(token);

    if (!payload) {
      return null;
    }

    const idEstudiante = Number(payload.idEstudiante ?? payload.sub);

    if (!Number.isFinite(idEstudiante)) {
      return null;
    }

    const nombres = payload.nombres ?? '';
    const apellidos = payload.apellidos ?? '';
    const correo = payload.correo ?? payload.email ?? '';
    const nombreCompleto = payload.name ?? `${nombres} ${apellidos}`.trim();

    return {
      idEstudiante,
      nombres,
      apellidos,
      correo,
      nombreCompleto,
    };
  }

  clear(): void {
    if (!this.isBrowser) {
      return;
    }

    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.expirationKey);
  }

  private getStoredExpiration(): string | null {
    if (!this.isBrowser) {
      return null;
    }

    return localStorage.getItem(this.expirationKey);
  }
}
