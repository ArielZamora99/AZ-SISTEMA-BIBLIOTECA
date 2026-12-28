import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LibroService } from '../../services/libro';

@Component({
  selector: 'app-libros',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './libros.html',
  styleUrl: './libros.css'
})
export class Libros implements OnInit {
  libros: any[] = [];
  solicitudes: any[] = [];

  cargando = true;
  cargandoSolicitudes = true;
  guardando = false;

  mensajeError = '';
  mensajeExito = '';
  mensajeErrorSolicitud = '';
  mensajeExitoSolicitud = '';

  mostrarFormulario = false;
  procesandoSolicitudId: number | null = null;
  procesandoLibroId: number | null = null;

  nuevoLibro: any = {
    titulo: '',
    autor: '',
    editorial: '',
    anio_publicacion: null,
    isbn: '',
    categoria: '',
    descripcion: '',
    cantidad_total: 1
  };

  constructor(
    private libroService: LibroService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.listarLibros();
    void this.listarSolicitudes();
  }

  get solicitudesPendientes(): any[] {
    return this.solicitudes.filter(
      solicitud => solicitud.estado === 'Pendiente'
    );
  }

  listarLibros(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.libroService.listar().subscribe({
      next: (datos) => {
        this.libros = [...datos].sort(
          (a, b) => a.id_libro - b.id_libro
        );

        this.cargando = false;
        this.cd.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar libros:', error);
        this.mensajeError = 'No se pudieron cargar los libros.';
        this.cargando = false;
        this.cd.detectChanges();
      }
    });
  }

  async listarSolicitudes(): Promise<void> {
    this.cargandoSolicitudes = true;
    this.mensajeErrorSolicitud = '';

    try {
      const respuesta = await fetch(
        'http://localhost:3003/api/prestamos'
      );

      const resultado = await respuesta.json().catch(() => []);

      if (!respuesta.ok) {
        throw new Error(
          resultado.mensaje || 'No se pudieron cargar las solicitudes.'
        );
      }

      this.solicitudes = Array.isArray(resultado) ? resultado : [];
    } catch (error: any) {
      console.error('Error al cargar solicitudes:', error);
      this.mensajeErrorSolicitud =
        error.message || 'No se pudieron cargar las solicitudes.';
    } finally {
      this.cargandoSolicitudes = false;
      this.cd.detectChanges();
    }
  }

  nombreSolicitante(solicitud: any): string {
    return solicitud.nombre_solicitante ||
      `Usuario ${solicitud.id_usuario}`;
  }

  tituloLibroSolicitud(solicitud: any): string {
    const libro = this.libros.find(
      item => Number(item.id_libro) === Number(solicitud.id_libro)
    );

    return libro?.titulo || `Libro ${solicitud.id_libro}`;
  }

  async resolverSolicitud(
    solicitud: any,
    decision: 'aprobar' | 'rechazar'
  ): Promise<void> {
    this.procesandoSolicitudId = solicitud.id_prestamo;
    this.mensajeErrorSolicitud = '';
    this.mensajeExitoSolicitud = '';

    try {
      const respuesta = await fetch(
        `http://localhost:3003/api/prestamos/${solicitud.id_prestamo}/${decision}`,
        { method: 'PUT' }
      );

      const resultado = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        throw new Error(
          resultado.mensaje ||
          `No se pudo ${decision === 'aprobar' ? 'aceptar' : 'rechazar'} la solicitud.`
        );
      }

      this.mensajeExitoSolicitud =
        decision === 'aprobar'
          ? 'Solicitud aceptada correctamente.'
          : 'Solicitud rechazada.';

      await this.listarSolicitudes();

      if (decision === 'aprobar') {
        this.listarLibros();
      }
    } catch (error: any) {
      console.error('Error al resolver solicitud:', error);
      this.mensajeErrorSolicitud =
        error.message || 'No se pudo procesar la solicitud.';
    } finally {
      this.procesandoSolicitudId = null;
      this.cd.detectChanges();
    }
  }

  abrirFormulario(): void {
    this.mensajeError = '';
    this.mensajeExito = '';
    this.limpiarFormulario();
    this.mostrarFormulario = true;
  }

  cancelarFormulario(): void {
    this.mostrarFormulario = false;
    this.limpiarFormulario();
  }

  limpiarFormulario(): void {
    this.nuevoLibro = {
      titulo: '',
      autor: '',
      editorial: '',
      anio_publicacion: null,
      isbn: '',
      categoria: '',
      descripcion: '',
      cantidad_total: 1
    };
  }

  guardarLibro(): void {
    if (
      !this.nuevoLibro.titulo.trim() ||
      !this.nuevoLibro.autor.trim() ||
      !this.nuevoLibro.cantidad_total ||
      Number(this.nuevoLibro.cantidad_total) < 1 ||
      !Number.isInteger(Number(this.nuevoLibro.cantidad_total))
    ) {
      this.mensajeError =
        'Ingrese el título, autor y una cantidad total válida.';
      return;
    }

    this.guardando = true;
    this.mensajeError = '';
    this.mensajeExito = '';

    const libro = {
      ...this.nuevoLibro,
      anio_publicacion: this.nuevoLibro.anio_publicacion || null,
      isbn: this.nuevoLibro.isbn || null,
      cantidad_total: Number(this.nuevoLibro.cantidad_total),
      cantidad_disponible: Number(this.nuevoLibro.cantidad_total)
    };

    this.libroService.registrar(libro).subscribe({
      next: (respuesta) => {
        this.guardando = false;
        this.mostrarFormulario = false;
        this.limpiarFormulario();

        this.mensajeExito =
          respuesta.mensaje || 'Libro registrado correctamente.';

        this.listarLibros();
        this.cd.detectChanges();
      },
      error: (error) => {
        this.guardando = false;
        this.mensajeError =
          error.error?.mensaje || 'No se pudo registrar el libro.';
        this.cd.detectChanges();
      }
    });
  }

  desactivarLibro(libro: any): void {
    if (this.procesandoLibroId !== null) {
      return;
    }

    this.procesandoLibroId = Number(libro.id_libro);
    this.mensajeError = '';
    this.mensajeExito = '';

    this.libroService.desactivar(Number(libro.id_libro)).subscribe({
      next: (respuesta) => {
        libro.estado = false;

        this.mensajeExito =
          respuesta?.mensaje || 'Libro desactivado correctamente.';

        this.procesandoLibroId = null;
        this.cd.detectChanges();
      },
      error: (error) => {
        console.error('Error al desactivar libro:', error);
        this.mensajeError =
          error.error?.mensaje || 'No se pudo desactivar el libro.';

        this.procesandoLibroId = null;
        this.cd.detectChanges();
      }
    });
  }

  activarLibro(libro: any): void {
    if (this.procesandoLibroId !== null) {
      return;
    }

    this.procesandoLibroId = Number(libro.id_libro);
    this.mensajeError = '';
    this.mensajeExito = '';

    this.libroService.activar(Number(libro.id_libro)).subscribe({
      next: (respuesta) => {
        libro.estado = true;

        this.mensajeExito =
          respuesta?.mensaje || 'Libro habilitado correctamente.';

        this.procesandoLibroId = null;
        this.cd.detectChanges();
      },
      error: (error) => {
        console.error('Error al habilitar libro:', error);
        this.mensajeError =
          error.error?.mensaje || 'No se pudo habilitar el libro.';

        this.procesandoLibroId = null;
        this.cd.detectChanges();
      }
    });
  }
}