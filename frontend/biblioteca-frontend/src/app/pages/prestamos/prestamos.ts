import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-prestamos',
  standalone: true,
  imports: [CommonModule],
  styleUrl: './prestamos.css',
  templateUrl: './prestamos.html'
})
export class Prestamos implements OnInit {
  prestamos: any[] = [];
  cargando = true;
  mensajeError = '';

  constructor(private cd: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarPrestamos();
  }

  async cargarPrestamos(): Promise<void> {
    this.cargando = true;
    this.mensajeError = '';

    try {
      const respuesta = await fetch(
        'http://localhost:3003/api/prestamos'
      );

      const resultado = await respuesta.json().catch(() => []);

      if (!respuesta.ok) {
        throw new Error(
          resultado.mensaje || 'No se pudo cargar el historial.'
        );
      }

      const registros = Array.isArray(resultado) ? resultado : [];

      this.prestamos = registros.map((prestamo: any) => ({
        ...prestamo,
        eventos: this.filtrarCambiosDeEstado(prestamo.eventos || [])
      }));
    } catch (error: any) {
      console.error('Error al cargar historial de préstamos:', error);
      this.mensajeError =
        error.message || 'No se pudo cargar el historial de préstamos.';
    } finally {
      this.cargando = false;
      this.cd.detectChanges();
    }
  }

  private filtrarCambiosDeEstado(eventos: any[]): any[] {
    const ordenados = [...eventos].sort(
      (a, b) =>
        new Date(a.fecha_hora).getTime() -
        new Date(b.fecha_hora).getTime()
    );

    const cambios: any[] = [];
    let estadoAnterior: string | null = null;

    for (const evento of ordenados) {
      if (evento.estado !== estadoAnterior) {
        cambios.push(evento);
        estadoAnterior = evento.estado;
      }
    }

    return cambios;
  }

  etiquetaEstado(estado: string): string {
    switch (estado) {
      case 'Pendiente':
        return 'Solicitud enviada';
      case 'En uso':
        return 'Aprobado · en uso';
      case 'Devuelto':
        return 'Devuelto';
      case 'Rechazado':
        return 'Rechazado';
      case 'Separado':
        return 'Separado';
      default:
        return estado;
    }
  }
}