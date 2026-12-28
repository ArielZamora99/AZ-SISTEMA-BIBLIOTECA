import { Component, HostListener } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css'
})
export class AdminLayout {
  nombreUsuario = 'Administrador';

  constructor(private router: Router) {
    this.cargarNombreUsuario();
  }

  @HostListener('window:usuarioActualizado', ['$event'])
  actualizarNombreUsuario(event: Event): void {
    const datos = (event as CustomEvent).detail;

    this.nombreUsuario =
      `${datos?.nombres || ''} ${datos?.apellidos || ''}`.trim() ||
      this.nombreUsuario;
  }

  private cargarNombreUsuario(): void {
    const datos = localStorage.getItem('usuario');

    if (!datos) {
      return;
    }

    try {
      const usuario = JSON.parse(datos);
      this.nombreUsuario =
        `${usuario.nombres || ''} ${usuario.apellidos || ''}`.trim() ||
        'Administrador';
    } catch (error) {
      console.error('No se pudieron leer los datos del usuario:', error);
    }
  }

  cerrarSesion(): void {
    localStorage.removeItem('usuario');
    this.router.navigate(['/login']);
  }
}