export interface AutenticarEstudianteRequest {
  correo: string;
  contrasena: string;
}

export interface AutenticacionEstudianteDto {
  token: string;
  tipoToken: string;
  expiraEn: string;
}
