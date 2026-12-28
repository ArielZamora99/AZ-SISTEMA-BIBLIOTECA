
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {

  private apiUrl = 'http://localhost:3001/api/usuarios';

  constructor(private http: HttpClient) {}

  // Listar usuarios
  listar(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Registrar usuario
  registrar(usuario: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, usuario);
  }

  // Iniciar sesión
  iniciarSesion(datos: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/login`,
      datos
    );
  }

  // Desactivar usuario
  desactivar(id: number): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/${id}/desactivar`,
      {}
    );
  }

  // Listar únicamente usuarios activos
  listarActivos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/activos`);
  }

  // Activar usuario
  activar(id: number): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/${id}/activar`,
      {}
    );
  }

    // Consultar usuario por ID
  obtenerPorId(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }
}
