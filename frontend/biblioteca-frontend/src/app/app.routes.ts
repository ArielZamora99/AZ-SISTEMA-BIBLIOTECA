import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes } from '@angular/router';

import { Dashboard } from './pages/dashboard/dashboard';
import { Usuarios } from './pages/usuarios/usuarios';
import { Libros } from './pages/libros/libros';
import { Prestamos } from './pages/prestamos/prestamos';

import { Login } from './pages/login/login';
import { Registro } from './pages/registro/registro';
import { Cuenta } from './pages/cuenta/cuenta';

import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { ClienteLayout } from './layouts/cliente-layout/cliente-layout';

import { adminGuard, clienteGuard } from './guards/rol.guard';

@Component({
  selector: 'app-cliente-inicio',
  standalone: true,
  imports: [CommonModule],
  template: `
    <main class="inicio-cliente">
      <section class="tarjeta-bienvenida">
        <div class="icono-libros">📚</div>

        <span class="etiqueta-bienvenida">AZ BIBLIOTECA</span>

        <h1>¡Bienvenido a AZ Biblioteca!</h1>

        <p>
          Explora nuestro catálogo y disfruta de la lectura.
          Siempre hay una nueva historia esperándote.
        </p>

        <div class="detalle-bienvenida">
          <span>📖</span>
          <span>Descubre tu próxima lectura favorita</span>
        </div>
      </section>
    </main>
  `,
  styles: [`
    .inicio-cliente {
      min-height: 68vh;
      display: grid;
      place-items: center;
      padding: 24px;
    }

    .tarjeta-bienvenida {
      width: min(760px, 100%);
      padding: 58px 42px;
      text-align: center;
      background: linear-gradient(145deg, #ffffff, #f0faf5);
      border: 1px solid #dcefe5;
      border-radius: 24px;
      box-shadow: 0 18px 45px rgba(20, 83, 45, 0.12);
    }

    .icono-libros {
      width: 88px;
      height: 88px;
      margin: 0 auto 22px;
      display: grid;
      place-items: center;
      background: #e1f3e9;
      border-radius: 50%;
      font-size: 46px;
    }

    .etiqueta-bienvenida {
      color: #237a57;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 3px;
    }

    .tarjeta-bienvenida h1 {
      margin: 14px 0;
      color: #14532d;
      font-size: clamp(32px, 5vw, 52px);
      line-height: 1.15;
    }

    .tarjeta-bienvenida > p {
      max-width: 560px;
      margin: 0 auto;
      color: #64748b;
      font-size: clamp(17px, 2vw, 21px);
      line-height: 1.7;
    }

    .detalle-bienvenida {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
      margin-top: 28px;
      color: #237a57;
      font-weight: 600;
    }

    .detalle-bienvenida span:first-child {
      font-size: 22px;
    }

    @media (max-width: 600px) {
      .inicio-cliente {
        min-height: 60vh;
        padding: 12px;
      }

      .tarjeta-bienvenida {
        padding: 42px 22px;
      }
    }
  `]
})
class ClienteInicio {}

@Component({
  selector: 'app-cliente-historial',
  standalone: true,
  imports: [CommonModule],
  template: `
    <main class="historial-cliente">
      <header class="historial-encabezado">
        <div>
          <span class="subtitulo">MI ACTIVIDAD</span>
          <h1>Historial de préstamos</h1>
          <p>Consulta los estados y las fechas de tus préstamos.</p>
        </div>

        <button
          type="button"
          class="btn-actualizar"
          (click)="cargarHistorial()"
          [disabled]="cargando">
          {{ cargando ? 'Actualizando...' : '↻ Actualizar' }}
        </button>
      </header>

      @if (mensajeError) {
        <div class="mensaje-error">{{ mensajeError }}</div>
      }

      @if (cargando) {
        <div class="estado-carga">Cargando tu historial...</div>
      } @else if (prestamos.length === 0) {
        <div class="estado-vacio">
          Todavía no tienes préstamos registrados.
        </div>
      } @else {
        <section class="lista-prestamos">
          @for (prestamo of prestamos; track prestamo.id_prestamo) {
            <article class="prestamo-card">
              <header class="prestamo-header">
                <div>
                  <span class="etiqueta-libro">LIBRO</span>
                  <h2>{{ prestamo.titulo_libro || 'Título no disponible' }}</h2>
                </div>

                <span class="estado-actual">
                  {{ etiquetaEstado(prestamo.estado) }}
                </span>
              </header>

              <div class="datos-prestamo">
                <div>
                  <strong>Devolución prevista</strong>
                  <span>
                    {{ prestamo.fecha_devolucion_prevista
                      ? (prestamo.fecha_devolucion_prevista | date:'dd/MM/yyyy')
                      : 'No indicada' }}
                  </span>
                </div>

                @if (prestamo.fecha_devolucion_real) {
                  <div>
                    <strong>Devolución registrada</strong>
                    <span>
                      {{ prestamo.fecha_devolucion_real | date:'dd/MM/yyyy' }}
                    </span>
                  </div>
                }
              </div>

              <h3 class="titulo-timeline">Cambios de estado</h3>

              @if (eventosUnicos(prestamo).length > 0) {
                <div class="timeline">
                  @for (
                    evento of eventosUnicos(prestamo);
                    track evento.id_historial;
                    let ultimo = $last
                  ) {
                    <div
                      class="evento"
                      [class.ultimo-evento]="ultimo">

                      <span class="punto">✓</span>

                      <div class="evento-info">
                        <strong>{{ etiquetaEstado(evento.estado) }}</strong>
                        <span>
                          🕒 {{ evento.fecha_hora | date:'dd/MM/yyyy HH:mm' }}
                        </span>
                      </div>

                    </div>
                  }
                </div>
              } @else {
                <p class="sin-eventos">
                  Este préstamo todavía no tiene eventos registrados.
                </p>
              }
            </article>
          }
        </section>
      }
    </main>
  `,
  styles: [`
    .historial-cliente {
      padding: 8px 0;
      color: #20302c;
    }

    .historial-encabezado {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      margin-bottom: 24px;
    }

    .subtitulo,
    .etiqueta-libro {
      color: #237a57;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 1.5px;
    }

    .historial-encabezado h1 {
      margin: 7px 0;
      color: #14532d;
      font-size: 30px;
    }

    .historial-encabezado p {
      margin: 0;
      color: #64748b;
    }

    .btn-actualizar {
      padding: 11px 16px;
      border: 0;
      border-radius: 9px;
      background: #237a57;
      color: white;
      font-weight: 700;
      cursor: pointer;
    }

    .btn-actualizar:disabled {
      opacity: 0.6;
      cursor: wait;
    }

    .mensaje-error,
    .estado-carga,
    .estado-vacio {
      padding: 16px;
      border-radius: 10px;
      background: white;
    }

    .mensaje-error {
      color: #a83232;
      background: #fff1f1;
    }

    .estado-carga,
    .estado-vacio {
      color: #64748b;
      text-align: center;
    }

    .lista-prestamos {
      display: grid;
      gap: 20px;
    }

    .prestamo-card {
      padding: 22px;
      border: 1px solid #dce9e2;
      border-radius: 16px;
      background: white;
      box-shadow: 0 8px 24px rgba(25, 55, 45, 0.06);
    }

    .prestamo-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
    }

    .prestamo-header h2 {
      margin: 6px 0 0;
      color: #14532d;
      font-size: 21px;
    }

    .estado-actual {
      padding: 7px 12px;
      border-radius: 999px;
      background: #e1f3e9;
      color: #176b50;
      font-size: 13px;
      font-weight: 700;
    }

    .datos-prestamo {
      display: flex;
      flex-wrap: wrap;
      gap: 24px;
      margin: 20px 0;
      padding: 14px;
      border-radius: 10px;
      background: #f5f9f6;
    }

    .datos-prestamo div {
      display: grid;
      gap: 5px;
    }

    .datos-prestamo strong {
      color: #52615c;
      font-size: 12px;
    }

    .datos-prestamo span {
      color: #263630;
      font-size: 14px;
    }

    .titulo-timeline {
      margin: 0 0 16px;
      color: #33483f;
      font-size: 16px;
    }

    .timeline {
      display: flex;
      overflow-x: auto;
      padding: 4px 2px 14px;
    }

    .evento {
      position: relative;
      flex: 1 0 190px;
      min-width: 190px;
    }

    .evento::after {
      position: absolute;
      top: 13px;
      left: 31px;
      right: 0;
      height: 3px;
      background: #b9d8cb;
      content: '';
    }

    .evento.ultimo-evento::after {
      display: none;
    }

    .punto {
      position: relative;
      z-index: 1;
      display: grid;
      width: 28px;
      height: 28px;
      place-items: center;
      border: 3px solid #25836e;
      border-radius: 50%;
      background: white;
      color: #25836e;
      font-size: 13px;
      font-weight: 700;
    }

    .evento-info {
      display: grid;
      gap: 7px;
      margin: 10px 12px 0 0;
      padding: 12px;
      border: 1px solid #e0e9e5;
      border-radius: 10px;
      background: #fbfdfc;
    }

    .evento-info strong {
      color: #263630;
      font-size: 14px;
    }

    .evento-info span {
      color: #64748b;
      font-size: 12px;
    }

    .sin-eventos {
      color: #64748b;
      font-size: 13px;
    }

    @media (max-width: 600px) {
      .historial-encabezado {
        align-items: flex-start;
        flex-direction: column;
      }

      .prestamo-header {
        flex-direction: column;
      }
    }
  `]
})
class ClienteHistorial implements OnInit {
  prestamos: any[] = [];
  cargando = true;
  mensajeError = '';

  constructor(private cd: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarHistorial();
  }

  async cargarHistorial(): Promise<void> {
    this.cargando = true;
    this.mensajeError = '';

    try {
      const datosSesion = localStorage.getItem('usuario');

      if (!datosSesion) {
        throw new Error('No se encontró una sesión activa.');
      }

      const usuario = JSON.parse(datosSesion);

      if (!usuario.id_usuario) {
        throw new Error('No se encontró el ID del usuario.');
      }

      const respuesta = await fetch(
        `http://localhost:3003/api/prestamos/usuario/${usuario.id_usuario}`
      );

      const resultado = await respuesta.json().catch(() => []);

      if (!respuesta.ok) {
        throw new Error(
          resultado.mensaje || 'No se pudo cargar tu historial.'
        );
      }

      this.prestamos = Array.isArray(resultado) ? resultado : [];
    } catch (error: any) {
      console.error('Error al cargar historial del cliente:', error);
      this.mensajeError =
        error.message || 'No se pudo cargar tu historial.';
    } finally {
      this.cargando = false;
      this.cd.detectChanges();
    }
  }

  eventosUnicos(prestamo: any): any[] {
    const eventos = [...(prestamo.eventos || [])].sort(
      (a, b) =>
        new Date(a.fecha_hora).getTime() -
        new Date(b.fecha_hora).getTime()
    );

    const resultado: any[] = [];
    let estadoAnterior: string | null = null;

    for (const evento of eventos) {
      if (evento.estado !== estadoAnterior) {
        resultado.push(evento);
        estadoAnterior = evento.estado;
      }
    }

    return resultado;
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

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: Login },
  { path: 'registro', component: Registro },

  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      { path: 'usuarios', component: Usuarios },
      { path: 'libros', component: Libros },
      { path: 'cuenta', component: Cuenta },
      { path: 'prestamos', component: Prestamos }
    ]
  },

  {
    path: 'cliente',
    component: ClienteLayout,
    canActivate: [clienteGuard],
    children: [
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      { path: 'inicio', component: ClienteInicio },
      { path: 'libros', component: Libros },
      { path: 'cuenta', component: Cuenta },
      { path: 'historial', component: ClienteHistorial }
    ]
  },

  { path: '**', redirectTo: 'login' }
];