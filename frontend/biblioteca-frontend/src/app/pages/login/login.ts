
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { UsuarioService } from '../../services/usuario';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  correo = '';
  password = '';
  mensaje = '';
  ingresando = false;

  constructor(
    private usuarioService: UsuarioService,
    private router: Router
  ) {}

  ingresar(): void {
    if (this.ingresando) {
      return;
    }

    this.mensaje = '';

    if (!this.correo.trim() || !this.password) {
      this.mensaje = 'Ingrese su correo y contraseña';
      return;
    }

    this.ingresando = true;

    this.usuarioService.iniciarSesion({
      correo: this.correo.trim(),
      password: this.password
    }).subscribe({
      next: (respuesta: any) => {
        this.ingresando = false;

        const usuario = respuesta.usuario;

        if (!usuario) {
          this.mensaje = 'El servidor no devolvió los datos del usuario';
          return;
        }

        localStorage.setItem('usuario', JSON.stringify(usuario));

        if (usuario.rol === 'Administrador') {
          this.router.navigate(['/admin/dashboard']);
        } else if (usuario.rol === 'Cliente') {
          this.router.navigate(['/cliente/inicio']);
        } else {
          localStorage.removeItem('usuario');
          this.mensaje = 'El usuario no tiene un rol válido';
        }
      },
      error: (error) => {
        console.error('Error de inicio de sesión:', error);

        this.ingresando = false;
        this.mensaje =
          error.error?.mensaje || 'No se pudo iniciar sesión';
      }
    });
  }
}