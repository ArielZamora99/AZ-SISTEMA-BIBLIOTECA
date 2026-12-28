
import { Component } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  mostrarLayout = true;

  get nombreUsuario(): string {
    const usuario = JSON.parse(
      localStorage.getItem('usuario') || '{}'
    );

    return usuario.nombres
      ? `${usuario.nombres} ${usuario.apellidos || ''}`.trim()
      : 'Mi cuenta';
  }

  constructor(private router: Router) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        const ruta = this.router.url;
        this.mostrarLayout = ruta !== '/login' && ruta !== '/registro';
      });
  }
}
