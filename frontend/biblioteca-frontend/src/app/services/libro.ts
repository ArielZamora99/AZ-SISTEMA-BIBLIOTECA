import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LibroService {
  private apiUrl = 'http://localhost:3002/api/libros';

  constructor(private http: HttpClient) {}

  // Consulta todos los libros.
  listar(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Consulta un libro por su ID.
  obtenerPorId(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  // Registra un libro nuevo.
  registrar(libro: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, libro);
  }

  // Actualiza los datos de un libro.
  actualizar(id: number, libro: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, libro);
  }

  // Desactiva el libro sin quitarlo del historial.
  desactivar(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }

  // Habilita nuevamente el libro.
  activar(id: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/activar`, {});
  }
}