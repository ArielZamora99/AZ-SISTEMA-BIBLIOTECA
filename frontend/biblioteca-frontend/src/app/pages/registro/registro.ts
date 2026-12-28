import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { UsuarioService } from '../../services/usuario';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class Registro {
  usuario = {
    nombres: '',
    apellidos: '',
    cedula: '',
    correo: '',
    telefono: '',
    password: ''
  };

  confirmarPassword = '';
  mensajeError = '';
  registroExitoso = false;
  registrando = false;

  constructor(
    private router: Router,
    private usuarioService: UsuarioService
  ) {}

  registrar(): void {
    this.mensajeError = '';

    if (
      !this.usuario.nombres.trim() ||
      !this.usuario.apellidos.trim() ||
      !this.usuario.cedula.trim() ||
      !this.usuario.correo.trim() ||
      !this.usuario.password
    ) {
      this.mensajeError = 'Completa todos los campos obligatorios.';
      return;
    }

    if (!/^\d{10}$/.test(this.usuario.cedula)) {
      this.mensajeError = 'La cédula debe tener 10 dígitos.';
      return;
    }

    if (this.usuario.password !== this.confirmarPassword) {
      this.mensajeError = 'Las contraseñas no coinciden.';
      return;
    }

    if (this.registrando) {
      return;
    }

    this.registrando = true;

    this.usuarioService.registrar(this.usuario).subscribe({
      next: () => {
        this.registrando = false;
        this.registroExitoso = true;
      },
      error: (error) => {
        this.registrando = false;

        this.mensajeError =
          error.error?.mensaje ||
          'No se pudo registrar el usuario. Verifica la conexión con el servidor.';
      }
    });
  }

  aceptarNotificacion(): void {
    this.registroExitoso = false;
    this.router.navigate(['/login']);
  }
}
