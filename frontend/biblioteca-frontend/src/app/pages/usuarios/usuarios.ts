
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UsuarioService } from '../../services/usuario';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css'
})
export class Usuarios implements OnInit {

  usuarios: any[] = [];

  cargando = true;
  mensajeError = '';
  mensajeExito = '';

  mostrarFormulario = false;
  guardando = false;

  nuevoUsuario = {
    nombres: '',
    apellidos: '',
    cedula: '',
    correo: '',
    telefono: '',
    password: ''
  };

  constructor(
    private usuarioService: UsuarioService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.listarUsuarios();
  }

  // Consultar usuarios
  listarUsuarios(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.usuarioService.listar().subscribe({
      next: (datos) => {
        this.usuarios = [...datos].sort(
          (a, b) => a.id_usuario - b.id_usuario
        );

        this.cargando = false;
        this.cd.detectChanges();
      },
      error: () => {
        this.mensajeError = 'No se pudieron cargar los usuarios.';
        this.cargando = false;
        this.cd.detectChanges();
      }
    });
  }
 
  // Mostrar formulario
  abrirFormulario(): void {
    this.mensajeError = '';
    this.mensajeExito = '';
    this.mostrarFormulario = true;
  }

  // Ocultar formulario
  cancelarFormulario(): void {
    this.mostrarFormulario = false;
    this.limpiarFormulario();
  }

  // Limpiar campos
  limpiarFormulario(): void {
    this.nuevoUsuario = {
      nombres: '',
      apellidos: '',
      cedula: '',
      correo: '',
      telefono: '',
      password: ''
    };
  }

  // Registrar usuario
  registrarUsuario(): void {

    if (
      !this.nuevoUsuario.nombres.trim() ||
      !this.nuevoUsuario.apellidos.trim() ||
      !this.nuevoUsuario.cedula.trim() ||
      !this.nuevoUsuario.correo.trim() ||
      !this.nuevoUsuario.password
    ) {
      this.mensajeError = 'Complete todos los campos obligatorios.';
      return;
    }

    this.guardando = true;
    this.mensajeError = '';

    this.usuarioService.registrar(this.nuevoUsuario).subscribe({
      next: (respuesta) => {
        this.guardando = false;
        this.mostrarFormulario = false;
        this.limpiarFormulario();

        this.mensajeExito = respuesta.mensaje || 'Usuario registrado correctamente.';

        this.listarUsuarios();
        this.cd.detectChanges();
      },
      error: (error) => {
        this.guardando = false;

        this.mensajeError =
          error.error?.mensaje || 'No se pudo registrar el usuario.';

        this.cd.detectChanges();
      }
    });
  }

  // Activar o desactivar usuario
  cambiarEstado(usuario: any): void {

    const accion = usuario.estado ? 'desactivar' : 'activar';

    const solicitud = usuario.estado
      ? this.usuarioService.desactivar(usuario.id_usuario)
      : this.usuarioService.activar(usuario.id_usuario);

    solicitud.subscribe({
      next: (respuesta) => {
        this.mensajeError = '';
        this.mensajeExito = respuesta.mensaje;
        this.listarUsuarios();
        this.cd.detectChanges();
      },
      error: (error) => {
        this.mensajeError =
          error.error?.mensaje || `No se pudo ${accion} el usuario.`;

        this.cd.detectChanges();
      }
    });
  }
}
