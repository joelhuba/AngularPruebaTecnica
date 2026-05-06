import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../auth/services/auth.service';
import { OfertasMateriaApiService } from '../../../materias/services/ofertas-materia-api.service';
import { ProgramasCreditoApiService } from '../../../programas-credito/services/programas-credito-api.service';
import { EstudiantesApiService } from '../../services/estudiantes-api.service';
import { PortalComponent } from './portal.component';

describe('PortalComponent', () => {
  let component: PortalComponent;
  let fixture: ComponentFixture<PortalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PortalComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            getEstudianteSesion: () => ({
              idEstudiante: 1,
              nombres: 'Ana',
              apellidos: 'Prueba',
              correo: 'ana@correo.com',
              nombreCompleto: 'Ana Prueba',
            }),
            logout: () => undefined,
          },
        },
        {
          provide: EstudiantesApiService,
          useValue: {
            obtenerTodos: () =>
              of({
                operacionExitosa: true,
                mensaje: null,
                errores: [],
                resultado: [],
              }),
            obtenerProgramasCreditoPorEstudiante: () =>
              of({
                operacionExitosa: true,
                mensaje: null,
                errores: [],
                resultado: [],
              }),
            obtenerMateriasActuales: () =>
              of({
                operacionExitosa: true,
                mensaje: null,
                errores: [],
                resultado: {
                  resumen: {
                    idEstudiante: 1,
                    materiasSeleccionadas: 0,
                    maximoMaterias: 3,
                    materiasDisponibles: 3,
                    creditosMaximos: 9,
                    creditosSeleccionados: 0,
                  },
                  materias: [],
                },
              }),
          },
        },
        {
          provide: OfertasMateriaApiService,
          useValue: {
            obtenerOfertas: () =>
              of({
                operacionExitosa: true,
                mensaje: null,
                errores: [],
                resultado: [],
              }),
          },
        },
        {
          provide: ProgramasCreditoApiService,
          useValue: {
            obtenerProgramas: () =>
              of({
                operacionExitosa: true,
                mensaje: null,
                errores: [],
                resultado: [],
              }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PortalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
