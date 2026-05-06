import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../shared/models/api-response.model';

@Injectable({ providedIn: 'root' })
export class ApiHttpService {
  private readonly http = inject(HttpClient);

  get<TResponse>(url: string): Observable<ApiResponse<TResponse>> {
    return this.http.get<ApiResponse<TResponse>>(url);
  }

  post<TRequest, TResponse>(
    url: string,
    body: TRequest
  ): Observable<ApiResponse<TResponse>> {
    return this.http.post<ApiResponse<TResponse>>(url, body);
  }

  put<TRequest, TResponse>(
    url: string,
    body: TRequest
  ): Observable<ApiResponse<TResponse>> {
    return this.http.put<ApiResponse<TResponse>>(url, body);
  }

  delete<TResponse>(url: string): Observable<ApiResponse<TResponse>> {
    return this.http.delete<ApiResponse<TResponse>>(url);
  }
}
