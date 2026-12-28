import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UsuarioService } from '../../services/usuario';

@Component({
  selector: 'app-cuenta',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cuenta.html',
  styleUrl: './cuenta.css'
})
export class Cuenta implements OnInit {
  usuario: any = null;
  cargando = true;
  mensajeError = '';

  modoPassword = false;
  modoEdicion = false;
  guardandoPerfil = false;

  mensajePerfil = '';
  errorPerfil = '';

  datosEdicion = {
    nombres: '',
    apellidos: '',
    cedula: '',
    correo: '',
    telefono: ''
  };

  contrasenaActual = '';
  nuevaContrasena = '';
  confirmarContrasena = '';

  mensajePassword = '';
  errorPassword = '';

  constructor(
    private usuarioService: UsuarioService,
    private route: ActivatedRoute,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      this.modoPassword = params.get('modo') === 'password';
      this.cd.detectChanges();
    });

    this.cargarCuenta();
  }

  cargarCuenta(): void {
    this.cargando = true;
    this.mensajeError = '';

    const datos = localStorage.getItem('usuario');

    if (!datos) {
      this.mensajeError = 'No se encontró una sesión activa.';
      this.cargando = false;
      this.cd.detectChanges();
      return;
    }

    try {
      const usuarioSesion = JSON.parse(datos);
      const id = usuarioSesion.id_usuario;

      if (!id) {
        this.mensajeError = 'No se encontró el ID del usuario.';
        this.cargando = false;
        this.cd.detectChanges();
        return;
      }

      this.usuarioService.obtenerPorId(id).subscribe({
        next: (respuesta: any) => {
          this.usuario = respuesta.usuario || respuesta;
          this.cargando = false;
          this.cd.detectChanges();
        },
        error: (error) => {
          console.error('Error al cargar la cuenta:', error);
          this.mensajeError =
            'No se pudieron cargar los datos de la cuenta.';
          this.cargando = false;
          this.cd.detectChanges();
        }
      });
    } catch (error) {
      console.error('Error al leer la sesión:', error);
      this.mensajeError = 'No se pudieron leer los datos de la sesión.';
      this.cargando = false;
      this.cd.detectChanges();
    }
  }

  iniciarEdicion(): void {
    this.mensajePerfil = '';
    this.errorPerfil = '';

    this.datosEdicion = {
      nombres: this.usuario?.nombres || '',
      apellidos: this.usuario?.apellidos || '',
      cedula: this.usuario?.cedula || '',
      correo: this.usuario?.correo || '',
      telefono: this.usuario?.telefono || ''
    };

    this.modoEdicion = true;
  }

  cancelarEdicion(): void {
    this.modoEdicion = false;
    this.errorPerfil = '';
    this.mensajePerfil = '';
  }

  async guardarCambios(): Promise<void> {
    this.errorPerfil = '';
    this.mensajePerfil = '';

    const nombres = this.datosEdicion.nombres.trim();
    const apellidos = this.datosEdicion.apellidos.trim();
    const cedula = this.datosEdicion.cedula.trim();
    const correo = this.datosEdicion.correo.trim();
    const telefono = this.datosEdicion.telefono.trim();

    if (!nombres || !apellidos || !cedula || !correo) {
      this.errorPerfil = 'Completa los campos obligatorios.';
      return;
    }

    if (!/^\d{10}$/.test(cedula)) {
      this.errorPerfil = 'La cédula debe tener 10 dígitos.';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      this.errorPerfil = 'Ingresa un correo electrónico válido.';
      return;
    }

    const id = this.usuario?.id_usuario;

    if (!id) {
      this.errorPerfil = 'No se encontró el ID de tu cuenta.';
      return;
    }

    this.guardandoPerfil = true;

    try {
      const respuesta = await fetch(
        `http://localhost:3001/api/usuarios/${id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            nombres,
            apellidos,
            cedula,
            correo,
            telefono
          })
        }
      );

      const resultado = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        throw new Error(
          resultado.mensaje || 'No se pudieron guardar los cambios.'
        );
      }

      const usuarioActualizado = resultado.usuario || resultado;

      this.usuario = {
        ...this.usuario,
        ...usuarioActualizado,
        nombres,
        apellidos,
        cedula,
        correo,
        telefono
      };

      const datosSesion = localStorage.getItem('usuario');
      const usuarioSesion = datosSesion ? JSON.parse(datosSesion) : {};

      localStorage.setItem(
        'usuario',
        JSON.stringify({
          ...usuarioSesion,
          nombres,
          apellidos,
          cedula,
          correo,
          telefono
        })
      );

      // Avisa a los layouts abiertos que deben actualizar el nombre.
      window.dispatchEvent(
        new CustomEvent('usuarioActualizado', {
          detail: { nombres, apellidos }
        })
      );

      this.modoEdicion = false;
      this.mensajePerfil = 'Tu información se actualizó correctamente.';
    } catch (error: any) {
      console.error('Error al actualizar el perfil:', error);
      this.errorPerfil =
        error.message || 'No se pudieron guardar los cambios.';
    } finally {
      this.guardandoPerfil = false;
      this.cd.detectChanges();
    }
  }

  cambiarContrasena(): void {
    this.errorPassword = '';
    this.mensajePassword = '';

    if (
      !this.contrasenaActual ||
      !this.nuevaContrasena ||
      !this.confirmarContrasena
    ) {
      this.errorPassword = 'Complete todos los campos.';
      return;
    }

    if (this.nuevaContrasena.length < 8) {
      this.errorPassword =
        'La nueva contraseña debe tener al menos 8 caracteres.';
      return;
    }

    if (this.nuevaContrasena !== this.confirmarContrasena) {
      this.errorPassword = 'Las contraseñas nuevas no coinciden.';
      return;
    }

    this.errorPassword =
      'El formulario está listo, pero falta conectar el servicio seguro del backend.';
  }
}