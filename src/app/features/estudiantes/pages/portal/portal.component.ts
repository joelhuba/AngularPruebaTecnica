import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { EstudianteSesion } from '../../../../core/models/auth-session.model';
import { AuthService } from '../../../auth/services/auth.service';
import {
  CompanieroClaseDto,
  MateriaActualEstudianteDto,
  MateriasActualesEstudianteDto,
  OfertaMateriaDto,
  ResumenMateriasActualesEstudianteDto,
} from '../../../materias/models/materia.model';
import { OfertasMateriaApiService } from '../../../materias/services/ofertas-materia-api.service';
import {
  ProgramaCreditoDto,
  ProgramaCreditoEstudianteDto,
} from '../../../programas-credito/models/programa-credito.model';
import { ProgramasCreditoApiService } from '../../../programas-credito/services/programas-credito-api.service';
import { EstudianteResumenDto } from '../../models/estudiante.model';
import { EstudiantesApiService } from '../../services/estudiantes-api.service';
import { ApiResponse } from '../../../../shared/models/api-response.model';

type PortalTab = 'resumen' | 'programa' | 'materias' | 'estudiantes' | 'perfil';
type SubjectFilter = 'todas' | 'disponibles' | 'seleccionadas' | 'bloqueadas';

interface SelectedSubject {
  idOfertaMateria: number;
  idEstudianteMateria: number;
  idProfesor: number;
  nombreMateria: string;
  grupo: string;
  creditos: number;
  profesor: string;
}

@Component({
  selector: 'app-portal',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './portal.component.html',
  styleUrl: './portal.component.scss',
})
export class PortalComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly estudiantesApiService = inject(EstudiantesApiService);
  private readonly ofertasMateriaApiService = inject(OfertasMateriaApiService);
  private readonly programasCreditoApiService = inject(ProgramasCreditoApiService);

  protected readonly session = signal<EstudianteSesion | null>(
    this.authService.getEstudianteSesion()
  );
  protected readonly activeTab = signal<PortalTab>('resumen');
  protected readonly navigationItems = [
    { id: 'resumen', label: 'Resumen', detail: 'Estado general' },
    { id: 'programa', label: 'Programa', detail: 'Creditos' },
    { id: 'materias', label: 'Materias', detail: 'Seleccion' },
    { id: 'estudiantes', label: 'Estudiantes', detail: 'Registros' },
    { id: 'perfil', label: 'Mi registro', detail: 'Actualizar datos' },
  ] satisfies Array<{ id: PortalTab; label: string; detail: string }>;
  protected readonly programas = signal<ProgramaCreditoDto[]>([]);
  protected readonly programasEstudiante = signal<ProgramaCreditoEstudianteDto[]>([]);
  protected readonly ofertas = signal<OfertaMateriaDto[]>([]);
  protected readonly estudiantes = signal<EstudianteResumenDto[]>([]);
  protected readonly selectedSubjects = signal<SelectedSubject[]>([]);
  protected readonly materiasResumen = signal<ResumenMateriasActualesEstudianteDto | null>(null);
  protected readonly companieros = signal<CompanieroClaseDto[]>([]);
  protected readonly selectedClassForCompanions = signal<SelectedSubject | null>(null);
  protected readonly companionsPanelOpen = signal(false);
  protected readonly subjectSearch = signal('');
  protected readonly subjectFilter = signal<SubjectFilter>('todas');
  protected readonly studentSearch = signal('');
  protected readonly activeClassLabel = signal('');
  protected readonly feedback = signal('');
  protected readonly feedbackOk = signal(false);
  protected readonly isLoading = signal(false);
  protected readonly actionLoading = signal('');
  protected readonly activeProgramaId = signal<number | null>(null);

  protected readonly profileForm = this.fb.nonNullable.group({
    nombres: [this.session()?.nombres ?? '', [Validators.required, Validators.minLength(2)]],
    apellidos: [this.session()?.apellidos ?? '', [Validators.required, Validators.minLength(2)]],
    numeroDocumento: ['', [Validators.required, Validators.minLength(5)]],
    correo: [this.session()?.correo ?? '', [Validators.required, Validators.email]],
  });

  protected readonly estudianteActual = computed(() => {
    const idEstudiante = this.session()?.idEstudiante;
    return this.estudiantes().find((estudiante) => estudiante.idEstudiante === idEstudiante) ?? null;
  });
  protected readonly programaSeleccionado = computed(
    () =>
      this.programasEstudiante().find(
        (programa) => programa.esSeleccionado || programa.idEstudianteProgramaCredito !== null
      ) ??
      this.programasEstudiante().find(
        (programa) => programa.idProgramaCredito === this.activeProgramaId()
      ) ??
      null
  );
  protected readonly programaActualNombre = computed(
    () => this.programaSeleccionado()?.nombrePrograma ?? this.estudianteActual()?.programaCredito ?? null
  );
  protected readonly tieneProgramaAdherido = computed(
    () =>
      this.programaSeleccionado() !== null ||
      Boolean(this.estudianteActual()?.programaCredito) ||
      this.activeProgramaId() !== null
  );
  protected readonly maxSubjects = computed(
    () => this.materiasResumen()?.maximoMaterias || 3
  );
  protected readonly maxCredits = computed(
    () => this.materiasResumen()?.creditosMaximos || this.maxSubjects() * 3
  );
  protected readonly selectedCredits = computed(
    () =>
      this.materiasResumen()?.creditosSeleccionados ??
      this.selectedSubjects().reduce((total, materia) => total + materia.creditos, 0)
  );
  protected readonly availableSubjectSlots = computed(() =>
    Math.max(this.maxSubjects() - this.selectedSubjects().length, 0)
  );
  protected readonly selectedSubjectProgress = computed(() =>
    this.getProgressPercentage(this.selectedSubjects().length, this.maxSubjects())
  );
  protected readonly selectedCreditProgress = computed(() =>
    this.getProgressPercentage(this.selectedCredits(), this.maxCredits())
  );
  protected readonly selectedTeacherIds = computed(
    () => new Set(this.selectedSubjects().map((materia) => materia.idProfesor))
  );
  protected readonly availableTeachersCount = computed(
    () => new Set(this.ofertas().map((oferta) => oferta.idProfesor)).size
  );
  protected readonly canSelectMoreSubjects = computed(
    () => this.selectedSubjects().length < this.maxSubjects()
  );
  protected readonly filteredOfertas = computed(() => {
    const query = this.subjectSearch().trim().toLowerCase();
    const filter = this.subjectFilter();

    return this.ofertas().filter((oferta) => {
      const profesor = `${oferta.nombresProfesor} ${oferta.apellidosProfesor}`.toLowerCase();
      const searchableText = [
        oferta.nombreMateria,
        oferta.descripcion ?? '',
        oferta.grupo,
        profesor,
      ]
        .join(' ')
        .toLowerCase();
      const matchesQuery = !query || searchableText.includes(query);

      if (!matchesQuery) {
        return false;
      }

      if (filter === 'seleccionadas') {
        return this.isMateriaSelected(oferta.idOfertaMateria);
      }

      if (filter === 'disponibles') {
        return !this.isMateriaDisabled(oferta);
      }

      if (filter === 'bloqueadas') {
        return this.isMateriaDisabled(oferta) && !this.isMateriaSelected(oferta.idOfertaMateria);
      }

      return true;
    });
  });
  protected readonly filteredEstudiantes = computed(() => {
    const query = this.studentSearch().trim().toLowerCase();

    if (!query) {
      return this.estudiantes();
    }

    return this.estudiantes().filter((estudiante) =>
      [
        estudiante.nombres,
        estudiante.apellidos,
        estudiante.correo,
        estudiante.programaCredito ?? '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  });

  ngOnInit(): void {
    this.loadPortalData();
  }

  protected loadPortalData(): void {
    this.isLoading.set(true);
    this.clearFeedback();

    forkJoin({
      programas: this.programasCreditoApiService.obtenerProgramas(),
      programasEstudiante: this.estudiantesApiService.obtenerProgramasCreditoPorEstudiante(),
      materiasActuales: this.estudiantesApiService.obtenerMateriasActuales(),
      ofertas: this.ofertasMateriaApiService.obtenerOfertas(),
      estudiantes: this.estudiantesApiService.obtenerTodos(),
    })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: ({ programas, programasEstudiante, materiasActuales, ofertas, estudiantes }) => {
          this.programas.set(programas.resultado ?? []);
          this.programasEstudiante.set(programasEstudiante.resultado ?? []);
          this.setMateriasActuales(materiasActuales.resultado);
          this.ofertas.set(ofertas.resultado ?? []);
          this.estudiantes.set(estudiantes.resultado ?? []);
          this.syncActiveProgramaFromApi();
        },
        error: () => {
          this.showFeedback('No fue posible cargar la informacion del portal.');
        },
      });
  }

  protected setTab(tab: PortalTab): void {
    this.activeTab.set(tab);
    this.clearFeedback();
  }

  protected updateSubjectSearch(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.subjectSearch.set(input?.value ?? '');
  }

  protected updateSubjectFilter(event: Event): void {
    const select = event.target as HTMLSelectElement | null;
    const value = select?.value;

    if (
      value === 'todas' ||
      value === 'disponibles' ||
      value === 'seleccionadas' ||
      value === 'bloqueadas'
    ) {
      this.subjectFilter.set(value);
    }
  }

  protected updateStudentSearch(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.studentSearch.set(input?.value ?? '');
  }

  protected adherirPrograma(programa: ProgramaCreditoDto): void {
    if (this.tieneProgramaAdherido()) {
      this.showFeedback('Ya tienes un programa de creditos adherido.');
      return;
    }

    this.actionLoading.set(`programa-${programa.idProgramaCredito}`);
    this.clearFeedback();

    this.estudiantesApiService
      .adherirProgramaCredito(programa.idProgramaCredito)
      .pipe(finalize(() => this.actionLoading.set('')))
      .subscribe({
        next: (response) => {
          if (!response.operacionExitosa) {
            this.showFeedback(response.mensaje ?? 'No fue posible adherirte al programa.');
            return;
          }

          this.activeProgramaId.set(programa.idProgramaCredito);
          this.showFeedback(`Te adheriste a ${programa.nombrePrograma}.`, true);
          this.refreshProgramasEstudiante();
          this.refreshEstudiantes();
        },
        error: (error: unknown) => {
          const message = this.getApiErrorMessage(
            error,
            'No pudimos conectar con el servicio de programas.'
          );

          const normalizedMessage = message.toLowerCase();

          if (
            normalizedMessage.includes('ya se encuentra adherido') ||
            normalizedMessage.includes('ya tienes un programa')
          ) {
            this.refreshProgramasEstudiante();
          }

          this.showFeedback(message);
        },
      });
  }

  protected seleccionarMateria(oferta: OfertaMateriaDto): void {
    if (!this.tieneProgramaAdherido()) {
      this.showFeedback('Debes adherirte a un programa antes de seleccionar materias.');
      return;
    }

    if (this.isMateriaSelected(oferta.idOfertaMateria)) {
      this.showFeedback('Ya seleccionaste esta materia.');
      return;
    }

    if (!this.canSelectMoreSubjects()) {
      this.showFeedback(`Solo puedes seleccionar ${this.maxSubjects()} materias.`);
      return;
    }

    if (this.selectedTeacherIds().has(oferta.idProfesor)) {
      this.showFeedback('No puedes seleccionar dos materias con el mismo profesor.');
      return;
    }

    this.actionLoading.set(`materia-${oferta.idOfertaMateria}`);
    this.clearFeedback();

    this.estudiantesApiService
      .seleccionarMateria(oferta.idOfertaMateria)
      .pipe(finalize(() => this.actionLoading.set('')))
      .subscribe({
        next: (response) => {
          if (!response.operacionExitosa) {
            this.showFeedback(response.mensaje ?? 'No fue posible seleccionar la materia.');
            return;
          }

          const selected = this.toSelectedSubjectFromOferta(
            oferta,
            response.resultado ?? oferta.idOfertaMateria
          );
          this.selectedSubjects.update((materias) => [...materias, selected]);
          this.showFeedback(`${oferta.nombreMateria} agregada a tu seleccion.`, true);
          this.refreshMateriasActuales();
          this.refreshEstudiantes();
        },
        error: (error: unknown) => {
          this.showFeedback(
            this.getApiErrorMessage(
              error,
              'No pudimos completar la adicion de la materia.'
            )
          );
        },
      });
  }

  protected eliminarMateria(materia: SelectedSubject): void {
    const idEstudiante = this.session()?.idEstudiante;

    if (!idEstudiante) {
      this.showFeedback('No se encontro la sesion del estudiante.');
      return;
    }

    this.actionLoading.set(`eliminar-${materia.idOfertaMateria}`);
    this.clearFeedback();

    this.estudiantesApiService
      .eliminarMateria(idEstudiante, materia.idEstudianteMateria)
      .pipe(finalize(() => this.actionLoading.set('')))
      .subscribe({
        next: (response) => {
          if (!response.operacionExitosa) {
            this.showFeedback(response.mensaje ?? 'No fue posible retirar la materia.');
            return;
          }

          this.selectedSubjects.update((materias) =>
            materias.filter((item) => item.idOfertaMateria !== materia.idOfertaMateria)
          );
          this.companieros.set([]);
          this.showFeedback(`${materia.nombreMateria} fue retirada.`, true);
          this.refreshMateriasActuales();
          this.refreshEstudiantes();
        },
        error: () => {
          this.showFeedback('No pudimos conectar con el servicio para retirar la materia.');
        },
      });
  }

  protected verCompanieros(materia: SelectedSubject): void {
    const idEstudiante = this.session()?.idEstudiante;

    if (!idEstudiante) {
      this.showFeedback('No se encontro la sesion del estudiante.');
      return;
    }

    this.actionLoading.set(`companieros-${materia.idOfertaMateria}`);
    this.selectedClassForCompanions.set(materia);
    this.activeClassLabel.set(`${materia.nombreMateria} - Grupo ${materia.grupo}`);
    this.companionsPanelOpen.set(true);
    this.companieros.set([]);
    this.clearFeedback();

    this.estudiantesApiService
      .obtenerCompanierosClase(idEstudiante, materia.idOfertaMateria)
      .pipe(finalize(() => this.actionLoading.set('')))
      .subscribe({
        next: (response) => {
          if (!response.operacionExitosa) {
            this.showFeedback(response.mensaje ?? 'No fue posible consultar companieros.');
            return;
          }

          this.companieros.set(response.resultado ?? []);
          this.showFeedback('Companieros cargados correctamente.', true);
        },
        error: () => {
          this.showFeedback('No pudimos conectar con el servicio de companieros.');
        },
      });
  }

  protected closeCompanieros(): void {
    this.companionsPanelOpen.set(false);
    this.selectedClassForCompanions.set(null);
    this.activeClassLabel.set('');
    this.companieros.set([]);
  }

  protected actualizarPerfil(): void {
    const idEstudiante = this.session()?.idEstudiante;

    if (!idEstudiante) {
      this.showFeedback('No se encontro la sesion del estudiante.');
      return;
    }

    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      this.showFeedback('Completa los datos de perfil antes de guardar.');
      return;
    }

    this.actionLoading.set('perfil');
    this.clearFeedback();

    this.estudiantesApiService
      .actualizar(idEstudiante, this.profileForm.getRawValue())
      .pipe(finalize(() => this.actionLoading.set('')))
      .subscribe({
        next: (response) => {
          if (!response.operacionExitosa) {
            this.showFeedback(response.mensaje ?? 'No fue posible actualizar el registro.');
            return;
          }

          const formValue = this.profileForm.getRawValue();
          this.session.update((session) =>
            session
              ? {
                  ...session,
                  nombres: formValue.nombres,
                  apellidos: formValue.apellidos,
                  correo: formValue.correo,
                  nombreCompleto: `${formValue.nombres} ${formValue.apellidos}`.trim(),
                }
              : session
          );
          this.showFeedback('Registro actualizado correctamente.', true);
          this.refreshEstudiantes();
        },
        error: () => {
          this.showFeedback('No pudimos conectar con el servicio de estudiantes.');
        },
      });
  }

  protected desactivarCuenta(): void {
    const idEstudiante = this.session()?.idEstudiante;

    if (!idEstudiante) {
      this.showFeedback('No se encontro la sesion del estudiante.');
      return;
    }

    if (typeof globalThis.confirm === 'function') {
      const confirmed = globalThis.confirm('Seguro que deseas desactivar tu registro?');

      if (!confirmed) {
        return;
      }
    }

    this.actionLoading.set('desactivar');
    this.clearFeedback();

    this.estudiantesApiService
      .desactivar(idEstudiante)
      .pipe(finalize(() => this.actionLoading.set('')))
      .subscribe({
        next: (response) => {
          if (!response.operacionExitosa) {
            this.showFeedback(response.mensaje ?? 'No fue posible desactivar el registro.');
            return;
          }

          this.authService.logout();
          this.router.navigate(['/login']);
        },
        error: () => {
          this.showFeedback('No pudimos conectar con el servicio de estudiantes.');
        },
      });
  }

  protected logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  protected isMateriaSelected(idOfertaMateria: number): boolean {
    return this.selectedSubjects().some((materia) => materia.idOfertaMateria === idOfertaMateria);
  }

  protected isProgramaActual(programa: ProgramaCreditoDto): boolean {
    const programaSeleccionado = this.programaSeleccionado();

    if (programaSeleccionado) {
      return programaSeleccionado.idProgramaCredito === programa.idProgramaCredito;
    }

    return (
      this.activeProgramaId() === programa.idProgramaCredito ||
      this.programaActualNombre()?.toLowerCase() === programa.nombrePrograma.toLowerCase()
    );
  }

  protected isMateriaDisabled(oferta: OfertaMateriaDto): boolean {
    return (
      !this.tieneProgramaAdherido() ||
      !oferta.activa ||
      (!this.isMateriaSelected(oferta.idOfertaMateria) &&
        (!this.canSelectMoreSubjects() || this.selectedTeacherIds().has(oferta.idProfesor)))
    );
  }

  protected getMateriaStatus(oferta: OfertaMateriaDto): string {
    if (this.isMateriaSelected(oferta.idOfertaMateria)) {
      return 'Seleccionada';
    }

    if (!oferta.activa) {
      return 'Inactiva';
    }

    if (!this.tieneProgramaAdherido()) {
      return 'Requiere programa';
    }

    if (!this.canSelectMoreSubjects()) {
      return 'Limite alcanzado';
    }

    if (this.selectedTeacherIds().has(oferta.idProfesor)) {
      return 'Mismo profesor';
    }

    return 'Disponible';
  }

  protected getMateriaStatusClass(oferta: OfertaMateriaDto): string {
    if (this.isMateriaSelected(oferta.idOfertaMateria)) {
      return 'selected';
    }

    if (!oferta.activa) {
      return 'inactive';
    }

    if (!this.tieneProgramaAdherido() || !this.canSelectMoreSubjects()) {
      return 'locked';
    }

    if (this.selectedTeacherIds().has(oferta.idProfesor)) {
      return 'warning';
    }

    return 'available';
  }

  protected getMateriaHint(oferta: OfertaMateriaDto): string {
    if (this.isMateriaSelected(oferta.idOfertaMateria)) {
      return 'Ya forma parte de tu seleccion actual.';
    }

    if (!oferta.activa) {
      return 'La oferta no esta disponible para registro.';
    }

    if (!this.tieneProgramaAdherido()) {
      return 'Primero debes adherirte a un programa.';
    }

    if (!this.canSelectMoreSubjects()) {
      return 'Ya alcanzaste el limite de materias.';
    }

    if (this.selectedTeacherIds().has(oferta.idProfesor)) {
      return 'Bloqueada porque ya tienes una clase con este profesor.';
    }

    return 'Disponible para agregar a tu registro.';
  }

  private refreshEstudiantes(): void {
    this.estudiantesApiService.obtenerTodos().subscribe({
      next: (response) => this.estudiantes.set(response.resultado ?? []),
    });
  }

  private refreshProgramasEstudiante(): void {
    this.estudiantesApiService.obtenerProgramasCreditoPorEstudiante().subscribe({
      next: (response) => {
        this.programasEstudiante.set(response.resultado ?? []);
        this.syncActiveProgramaFromApi();
      },
    });
  }

  private refreshMateriasActuales(): void {
    this.estudiantesApiService.obtenerMateriasActuales().subscribe({
      next: (response) => this.setMateriasActuales(response.resultado),
    });
  }

  private syncActiveProgramaFromApi(): void {
    const programaSeleccionado = this.programasEstudiante().find(
      (programa) => programa.esSeleccionado || programa.idEstudianteProgramaCredito !== null
    );

    this.activeProgramaId.set(programaSeleccionado?.idProgramaCredito ?? null);
  }

  private setMateriasActuales(materiasActuales: MateriasActualesEstudianteDto | null): void {
    this.materiasResumen.set(materiasActuales?.resumen ?? null);
    this.selectedSubjects.set(
      materiasActuales?.materias.map((materia) => this.toSelectedSubjectFromActual(materia)) ?? []
    );
  }

  private getProgressPercentage(value: number, max: number): number {
    if (max <= 0) {
      return 0;
    }

    return Math.min(Math.round((value / max) * 100), 100);
  }

  private toSelectedSubjectFromActual(materia: MateriaActualEstudianteDto): SelectedSubject {
    return {
      idOfertaMateria: materia.idOfertaMateria,
      idEstudianteMateria: materia.idEstudianteMateria,
      idProfesor: materia.idProfesor,
      nombreMateria: materia.nombreMateria,
      grupo: materia.grupo,
      creditos: materia.creditos,
      profesor: materia.nombreProfesor,
    };
  }

  private toSelectedSubjectFromOferta(
    oferta: OfertaMateriaDto,
    idEstudianteMateria: number
  ): SelectedSubject {
    return {
      idOfertaMateria: oferta.idOfertaMateria,
      idEstudianteMateria,
      idProfesor: oferta.idProfesor,
      nombreMateria: oferta.nombreMateria,
      grupo: oferta.grupo,
      creditos: oferta.creditos,
      profesor: `${oferta.nombresProfesor} ${oferta.apellidosProfesor}`.trim(),
    };
  }

  private clearFeedback(): void {
    this.feedback.set('');
    this.feedbackOk.set(false);
  }

  private showFeedback(message: string, ok = false): void {
    this.feedback.set(message);
    this.feedbackOk.set(ok);
  }

  private getApiErrorMessage(error: unknown, fallback: string): string {
    if (!(error instanceof HttpErrorResponse)) {
      return fallback;
    }

    const apiError = error.error as Partial<ApiResponse<unknown>> | string | null;

    if (typeof apiError === 'string') {
      return apiError || fallback;
    }

    return apiError?.mensaje || apiError?.errores?.[0] || fallback;
  }
}
