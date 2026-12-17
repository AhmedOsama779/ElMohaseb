import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api.models';
import { ReviewRequest } from '../models/catalog.models';

@Injectable({ providedIn: 'root' })
export class Reviews {
  private http = inject(HttpClient);

  add(body: ReviewRequest) {
        return this.http.post<ApiResponse<unknown>>(`${environment.mainApiUrl}/Review/Review`, body);
  }
}
