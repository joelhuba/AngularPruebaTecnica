import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiEndpoints } from '../../../core/config/api-endpoints';
import { ApiHttpService } from '../../../core/services/api-http.service';
import { ApiResponse } from '../../../shared/models/api-response.model';
import { OfertaMateriaDto } from '../models/materia.model';

@Injectable({ providedIn: 'root' })
export class OfertasMateriaApiService {
  private readonly apiHttp = inject(ApiHttpService);

  obtenerOfertas(): Observable<ApiResponse<OfertaMateriaDto[]>> {
    return this.apiHttp.get<OfertaMateriaDto[]>(ApiEndpoints.ofertasMateria.base);
  }
}
