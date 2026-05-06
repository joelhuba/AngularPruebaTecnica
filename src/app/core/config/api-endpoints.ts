import { environment } from '../../../environments/environment';

export const API_BASE_URL = environment.apiBaseUrl.replace(/\/+$/, '');

export const ApiEndpoints = {
  estudiantes: {
    base: `${API_BASE_URL}/Estudiantes`,
    autenticacion: `${API_BASE_URL}/Estudiantes/autenticacion`,
    porId: (idEstudiante: number) => `${API_BASE_URL}/Estudiantes/${idEstudiante}`,
    programasCredito: `${API_BASE_URL}/Estudiantes/programas-credito`,
    materias: `${API_BASE_URL}/Estudiantes/materias`,
    eliminarMateria: (idEstudiante: number, idEstudianteMateria: number) =>
      `${API_BASE_URL}/Estudiantes/${idEstudiante}/materias/${idEstudianteMateria}`,
    companierosClase: (idEstudiante: number, idOfertaMateria: number) =>
      `${API_BASE_URL}/Estudiantes/${idEstudiante}/materias/${idOfertaMateria}/companieros`,
  },
  ofertasMateria: {
    base: `${API_BASE_URL}/OfertasMateria`,
  },
  programasCredito: {
    base: `${API_BASE_URL}/ProgramasCredito`,
  },
} as const;
