export interface SeleccionarMateriaRequest {
  idOfertaMateria: number;
}

export interface OfertaMateriaDto {
  idOfertaMateria: number;
  idMateria: number;
  nombreMateria: string;
  descripcion: string | null;
  creditos: number;
  idProfesor: number;
  nombresProfesor: string;
  apellidosProfesor: string;
  grupo: string;
  cupoMaximo: number | null;
  activa: boolean;
}

export interface CompanieroClaseDto {
  nombreMateria: string;
  grupo: string;
  nombreProfesor: string;
  nombreCompaniero: string;
}

export interface ResumenMateriasActualesEstudianteDto {
  idEstudiante: number;
  materiasSeleccionadas: number;
  maximoMaterias: number;
  materiasDisponibles: number;
  creditosMaximos: number;
  creditosSeleccionados: number;
}

export interface MateriaActualEstudianteDto {
  idEstudianteMateria: number;
  idOfertaMateria: number;
  idMateria: number;
  nombreMateria: string;
  creditos: number;
  descripcion: string | null;
  idProfesor: number;
  nombreProfesor: string;
  grupo: string;
  cupoMaximo: number | null;
  fechaSeleccion: string;
}

export interface MateriasActualesEstudianteDto {
  resumen: ResumenMateriasActualesEstudianteDto;
  materias: MateriaActualEstudianteDto[];
}
