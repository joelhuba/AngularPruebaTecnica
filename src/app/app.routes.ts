import { Routes } from '@angular/router';
import { authGuard, publicOnlyGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/pages/login/login.component';
import { PortalComponent } from './features/estudiantes/pages/portal/portal.component';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [publicOnlyGuard],
    title: 'Iniciar sesion',
  },
  {
    path: 'portal',
    component: PortalComponent,
    canActivate: [authGuard],
    title: 'Portal estudiantes',
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login',
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
