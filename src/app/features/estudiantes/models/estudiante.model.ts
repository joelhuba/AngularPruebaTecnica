export interface CrearEstudianteRequest {
  nombres: string;
  apellidos: string;
  numeroDocumento: string;
  correo: string;
  contrasena: string;
}

export interface ActualizarEstudianteRequest {
  nombres: string;
  apellidos: string;
  numeroDocumento: string;
  correo: string;
}

export interface EstudianteResumenDto {
  idEstudiante: number;
  nombres: string;
  apellidos: string;
  correo: string;
  fechaRegistro: string;
  programaCredito: string | null;
  materiasSeleccionadas: number;
}
