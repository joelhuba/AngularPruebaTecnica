export interface AdherirProgramaCreditoRequest {
  idProgramaCredito: number;
}

export interface ProgramaCreditoDto {
  idProgramaCredito: number;
  nombrePrograma: string;
  descripcion: string | null;
  creditosMaximos: number;
  activo: boolean;
}

export interface ProgramaCreditoEstudianteDto {
  idProgramaCredito: number;
  nombrePrograma: string;
  descripcion: string | null;
  creditosMaximos: number;
  esSeleccionado: boolean;
  idEstudianteProgramaCredito: number | null;
  fechaAdhesion: string | null;
}
