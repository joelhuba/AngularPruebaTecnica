export interface JwtEstudiantePayload {
  sub?: string;
  jti?: string;
  email?: string;
  name?: string;
  idEstudiante?: string;
  nombres?: string;
  apellidos?: string;
  correo?: string;
  exp?: number;
  nbf?: number;
  iss?: string;
  aud?: string | string[];
  [claim: string]: unknown;
}

export interface EstudianteSesion {
  idEstudiante: number;
  nombres: string;
  apellidos: string;
  correo: string;
  nombreCompleto: string;
}
