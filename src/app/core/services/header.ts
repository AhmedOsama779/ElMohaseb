import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api.models';

// GET /api/Header/Header: the top banner of the home page
export interface HeaderInfo {
  title: string;
  description: string;
  cover: string;   // link of the cover picture
}

@Injectable({ providedIn: 'root' })
export class HeaderApi {
  private http = inject(HttpClient);

  get() {
    return this.http.get<ApiResponse<HeaderInfo>>(`${environment.mainApiUrl}/Header/Header`);
  }
}
