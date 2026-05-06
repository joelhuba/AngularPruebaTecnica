import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiEndpoints } from '../../../core/config/api-endpoints';
import { EstudianteSesion } from '../../../core/models/auth-session.model';
import { ApiHttpService } from '../../../core/services/api-http.service';
import { TokenStorageService } from '../../../core/services/token-storage.service';
import { ApiResponse } from '../../../shared/models/api-response.model';
import {
  AutenticacionEstudianteDto,
  AutenticarEstudianteRequest,
} from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiHttp = inject(ApiHttpService);
  private readonly tokenStorage = inject(TokenStorageService);

  login(
    request: AutenticarEstudianteRequest
  ): Observable<ApiResponse<AutenticacionEstudianteDto>> {
    return this.apiHttp
      .post<AutenticarEstudianteRequest, AutenticacionEstudianteDto>(
        ApiEndpoints.estudiantes.autenticacion,
        request
      )
      .pipe(
        tap((response) => {
          const autenticacion = response.resultado;

          if (response.operacionExitosa && autenticacion?.token) {
            this.tokenStorage.saveToken(autenticacion.token, autenticacion.expiraEn);
          }
        })
      );
  }

  logout(): void {
    this.tokenStorage.clear();
  }

  isAuthenticated(): boolean {
    return this.tokenStorage.hasValidToken();
  }

  getEstudianteSesion(): EstudianteSesion | null {
    return this.tokenStorage.getEstudianteSesion();
  }

  getToken(): string | null {
    return this.tokenStorage.getToken();
  }
}
