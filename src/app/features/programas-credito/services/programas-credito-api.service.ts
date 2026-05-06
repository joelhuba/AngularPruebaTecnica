import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiEndpoints } from '../../../core/config/api-endpoints';
import { ApiHttpService } from '../../../core/services/api-http.service';
import { ApiResponse } from '../../../shared/models/api-response.model';
import { ProgramaCreditoDto } from '../models/programa-credito.model';

@Injectable({ providedIn: 'root' })
export class ProgramasCreditoApiService {
  private readonly apiHttp = inject(ApiHttpService);

  obtenerProgramas(): Observable<ApiResponse<ProgramaCreditoDto[]>> {
    return this.apiHttp.get<ProgramaCreditoDto[]>(ApiEndpoints.programasCredito.base);
  }
}
