
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);

  const datos = localStorage.getItem('usuario');

  if (!datos) {
    return router.createUrlTree(['/login']);
  }

  const usuario = JSON.parse(datos);

  if (usuario.rol !== 'Administrador') {
    return router.createUrlTree(['/cliente/inicio']);
  }

  return true;
};

export const clienteGuard: CanActivateFn = () => {
  const router = inject(Router);

  const datos = localStorage.getItem('usuario');

  if (!datos) {
    return router.createUrlTree(['/login']);
  }

  const usuario = JSON.parse(datos);

  if (usuario.rol !== 'Cliente') {
    return router.createUrlTree(['/admin/dashboard']);
  }

  return true;
  
};
