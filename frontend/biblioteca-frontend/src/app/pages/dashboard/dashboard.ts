
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UsuarioService } from '../../services/usuario';
import { LibroService } from '../../services/libro';
import { PrestamoService } from '../../services/prestamo';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  totalUsuarios = 0;
  totalLibros = 0;
  totalPrestamos = 0;

  constructor(
    private usuarioService: UsuarioService,
    private libroService: LibroService,
    private prestamoService: PrestamoService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.usuarioService.listar().subscribe({
      next: datos => {
        this.totalUsuarios = datos.length;
        this.cd.detectChanges();
      }
    });

    this.libroService.listar().subscribe({
      next: datos => {
        this.totalLibros = datos.length;
        this.cd.detectChanges();
      }
    });

    this.prestamoService.listar().subscribe({
      next: datos => {
        this.totalPrestamos = datos.length;
        this.cd.detectChanges();
      }
    });

  }
}
