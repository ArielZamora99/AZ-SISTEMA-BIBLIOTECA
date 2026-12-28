import {
  Component,
  ChangeDetectorRef,
  HostListener
} from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

import { UsuarioService } from '../../services/usuario';
import { LibroService } from '../../services/libro';

@Component({
  selector: 'app-cliente-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet],
  templateUrl: './cliente-layout.html',
  styleUrl: './cliente-layout.css'
})
export class ClienteLayout {
  nombreUsuario = 'Cliente';

  mostrarLectores = false;
  lectores: any[] = [];
  cargandoLectores = false;
  mensajeError = '';

  mostrarLibros = false;
  libros: any[] = [];
  cargandoLibros = false;
  mensajeErrorLibros = '';

  solicitudes: any[] = [];
  mensajeExitoPrestamo = '';
  mensajeErrorPrestamo = '';
  procesandoLibroId: number | null = null;

  constructor(
    private router: Router,
    private usuarioService: UsuarioService,
    private libroService: LibroService,
    private cd: ChangeDetectorRef
  ) {
    const usuario = this.usuarioActual();

    if (usuario) {
      this.nombreUsuario =
        `${usuario.nombres || ''} ${usuario.apellidos || ''}`.trim() ||
        'Cliente';
    }
  }

  @HostListener('window:usuarioActualizado', ['$event'])
  actualizarNombreUsuario(event: Event): void {
    const datos = (event as CustomEvent).detail;

    this.nombreUsuario =
      `${datos?.nombres || ''} ${datos?.apellidos || ''}`.trim() ||
      this.nombreUsuario;

    this.cd.detectChanges();
  }

  private usuarioActual(): any | null {
    const datos = localStorage.getItem('usuario');

    if (!datos) {
      return null;
    }

    try {
      return JSON.parse(datos);
    } catch {
      return null;
    }
  }

  verLectores(): void {
    this.mostrarLectores = true;
    this.mostrarLibros = false;
    this.cargandoLectores = true;
    this.mensajeError = '';

    this.usuarioService.listarActivos().subscribe({
      next: (datos) => {
        this.lectores = datos;
        this.cargandoLectores = false;
        this.cd.detectChanges();
      },
      error: (error) => {
        console.error('Error al consultar lectores:', error);
        this.mensajeError = 'No se pudieron cargar los lectores.';
        this.cargandoLectores = false;
        this.cd.detectChanges();
      }
    });
  }

  verLibros(): void {
    this.mostrarLectores = false;
    this.mostrarLibros = true;
    this.cargandoLibros = true;
    this.mensajeErrorLibros = '';
    this.mensajeExitoPrestamo = '';
    this.mensajeErrorPrestamo = '';

    this.cd.detectChanges();

    this.libroService.listar().subscribe({
      next: (datos) => {
        this.libros = [...datos].sort(
          (a, b) => a.id_libro - b.id_libro
        );

        this.cargandoLibros = false;
        this.cd.detectChanges();

        void this.cargarSolicitudes();
      },
      error: (error) => {
        console.error('Error al consultar catálogo de libros:', error);
        this.mensajeErrorLibros =
          'No se pudo cargar el catálogo de libros.';
        this.cargandoLibros = false;
        this.cd.detectChanges();
      }
    });
  }

  async cargarSolicitudes(): Promise<void> {
    const usuario = this.usuarioActual();

    if (!usuario?.id_usuario) {
      this.mensajeErrorPrestamo = 'No se pudo identificar tu usuario.';
      this.cd.detectChanges();
      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:3003/api/prestamos/usuario/${usuario.id_usuario}`
      );

      if (!respuesta.ok) {
        throw new Error('No se pudieron consultar tus solicitudes.');
      }

      this.solicitudes = await respuesta.json();
    } catch (error) {
      console.error('Error al consultar solicitudes:', error);
      this.mensajeErrorPrestamo =
        'No se pudieron cargar tus solicitudes.';
    } finally {
      this.cd.detectChanges();
    }
  }

  solicitudPorLibro(idLibro: number): any | undefined {
    return this.solicitudes.find(
      (solicitud) => Number(solicitud.id_libro) === Number(idLibro)
    );
  }

  async solicitarPrestamo(libro: any): Promise<void> {
    const usuario = this.usuarioActual();

    this.mensajeExitoPrestamo = '';
    this.mensajeErrorPrestamo = '';

    if (!usuario?.id_usuario) {
      this.mensajeErrorPrestamo =
        'Inicia sesión nuevamente para solicitar un libro.';
      return;
    }

    if (!libro.estado || Number(libro.cantidad_disponible) <= 0) {
      this.mensajeErrorPrestamo = 'Este libro no está disponible.';
      return;
    }

    const solicitudActual = this.solicitudPorLibro(libro.id_libro);

    if (
      solicitudActual &&
      ['Pendiente', 'Separado', 'En uso'].includes(solicitudActual.estado)
    ) {
      this.mensajeErrorPrestamo =
        'Ya tienes una solicitud activa para este libro.';
      return;
    }

    const fecha = new Date();
    fecha.setDate(fecha.getDate() + 14);

    const fechaPrevista = [
      fecha.getFullYear(),
      String(fecha.getMonth() + 1).padStart(2, '0'),
      String(fecha.getDate()).padStart(2, '0')
    ].join('-');

    this.procesandoLibroId = libro.id_libro;

    try {
      const respuesta = await fetch(
        'http://localhost:3003/api/prestamos',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            id_usuario: usuario.id_usuario,
            id_libro: libro.id_libro,
            fecha_devolucion_prevista: fechaPrevista
          })
        }
      );

      const resultado = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        throw new Error(
          resultado.mensaje || 'No se pudo enviar la solicitud.'
        );
      }

      this.mensajeExitoPrestamo =
        'Solicitud enviada. Espera la respuesta del administrador.';

      await this.cargarSolicitudes();
    } catch (error: any) {
      console.error('Error al solicitar el libro:', error);
      this.mensajeErrorPrestamo =
        error.message || 'No se pudo enviar la solicitud.';
    } finally {
      this.procesandoLibroId = null;
      this.cd.detectChanges();
    }
  }

  async cambiarEstadoPrestamo(
    solicitud: any,
    estado: 'En uso' | 'Devuelto'
  ): Promise<void> {
    const usuario = this.usuarioActual();

    if (!usuario?.id_usuario) {
      this.mensajeErrorPrestamo =
        'Inicia sesión nuevamente para continuar.';
      return;
    }

    this.mensajeExitoPrestamo = '';
    this.mensajeErrorPrestamo = '';
    this.procesandoLibroId = solicitud.id_libro;

    try {
      const esDevolucion = estado === 'Devuelto';

      const url = esDevolucion
        ? `http://localhost:3003/api/prestamos/${solicitud.id_prestamo}/devolucion`
        : `http://localhost:3003/api/prestamos/${solicitud.id_prestamo}/estado`;

      const cuerpo = esDevolucion
        ? { id_usuario: usuario.id_usuario }
        : { id_usuario: usuario.id_usuario, estado };

      const respuesta = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(cuerpo)
      });

      const resultado = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        throw new Error(
          resultado.mensaje || 'No se pudo actualizar el préstamo.'
        );
      }

      this.mensajeExitoPrestamo = esDevolucion
        ? 'Devolución registrada correctamente.'
        : 'El préstamo quedó marcado como en uso.';

      await this.cargarSolicitudes();

      if (esDevolucion) {
        await this.recargarLibros();
      }
    } catch (error: any) {
      console.error('Error al actualizar el préstamo:', error);
      this.mensajeErrorPrestamo =
        error.message || 'No se pudo actualizar el préstamo.';
    } finally {
      this.procesandoLibroId = null;
      this.cd.detectChanges();
    }
  }

  private recargarLibros(): Promise<void> {
    return new Promise((resolve) => {
      this.libroService.listar().subscribe({
        next: (datos) => {
          this.libros = [...datos].sort(
            (a, b) => a.id_libro - b.id_libro
          );
          this.cd.detectChanges();
          resolve();
        },
        error: (error) => {
          console.error(
            'No se pudo actualizar la disponibilidad:',
            error
          );
          resolve();
        }
      });
    });
  }

  cerrarSesion(): void {
    localStorage.removeItem('usuario');
    this.router.navigate(['/login']);
  }
}