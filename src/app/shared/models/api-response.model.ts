export interface ApiResponse<T> {
  operacionExitosa: boolean;
  mensaje: string | null;
  errores: string[];
  resultado: T | null;
}
