import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiEndpoints } from '../../../core/config/api-endpoints';
import { ApiHttpService } from '../../../core/services/api-http.service';
import {
  CompanieroClaseDto,
  MateriasActualesEstudianteDto,
  SeleccionarMateriaRequest,
} from '../../materias/models/materia.model';
import {
  AdherirProgramaCreditoRequest,
  ProgramaCreditoEstudianteDto,
} from '../../programas-credito/models/programa-credito.model';
import { ApiResponse } from '../../../shared/models/api-response.model';
import {
  ActualizarEstudianteRequest,
  CrearEstudianteRequest,
  EstudianteResumenDto,
} from '../models/estudiante.model';

@Injectable({ providedIn: 'root' })
export class EstudiantesApiService {
  private readonly apiHttp = inject(ApiHttpService);

  crear(request: CrearEstudianteRequest): Observable<ApiResponse<number>> {
    return this.apiHttp.post<CrearEstudianteRequest, number>(
      ApiEndpoints.estudiantes.base,
      request
    );
  }

  actualizar(
    idEstudiante: number,
    request: ActualizarEstudianteRequest
  ): Observable<ApiResponse<number>> {
    return this.apiHttp.put<ActualizarEstudianteRequest, number>(
      ApiEndpoints.estudiantes.porId(idEstudiante),
      request
    );
  }

  desactivar(idEstudiante: number): Observable<ApiResponse<number>> {
    return this.apiHttp.delete<number>(ApiEndpoints.estudiantes.porId(idEstudiante));
  }

  obtenerTodos(): Observable<ApiResponse<EstudianteResumenDto[]>> {
    return this.apiHttp.get<EstudianteResumenDto[]>(ApiEndpoints.estudiantes.base);
  }

  obtenerProgramasCreditoPorEstudiante(): Observable<
    ApiResponse<ProgramaCreditoEstudianteDto[]>
  > {
    return this.apiHttp.get<ProgramaCreditoEstudianteDto[]>(
      ApiEndpoints.estudiantes.programasCredito
    );
  }

  obtenerMateriasActuales(): Observable<ApiResponse<MateriasActualesEstudianteDto>> {
    return this.apiHttp.get<MateriasActualesEstudianteDto>(
      ApiEndpoints.estudiantes.materias
    );
  }

  adherirProgramaCredito(idProgramaCredito: number): Observable<ApiResponse<number>> {
    const request: AdherirProgramaCreditoRequest = { idProgramaCredito };

    return this.apiHttp.post<AdherirProgramaCreditoRequest, number>(
      ApiEndpoints.estudiantes.programasCredito,
      request
    );
  }

  seleccionarMateria(idOfertaMateria: number): Observable<ApiResponse<number>> {
    const request: SeleccionarMateriaRequest = { idOfertaMateria };

    return this.apiHttp.post<SeleccionarMateriaRequest, number>(
      ApiEndpoints.estudiantes.materias,
      request
    );
  }

  eliminarMateria(
    idEstudiante: number,
    idEstudianteMateria: number
  ): Observable<ApiResponse<number>> {
    return this.apiHttp.delete<number>(
      ApiEndpoints.estudiantes.eliminarMateria(idEstudiante, idEstudianteMateria)
    );
  }

  obtenerCompanierosClase(
    idEstudiante: number,
    idOfertaMateria: number
  ): Observable<ApiResponse<CompanieroClaseDto[]>> {
    return this.apiHttp.get<CompanieroClaseDto[]>(
      ApiEndpoints.estudiantes.companierosClase(idEstudiante, idOfertaMateria)
    );
  }
}
