import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api.models';
import { CatalogNode } from '../models/catalog.models';
import { Auth } from './auth';

// Keeps only active nodes, and drops categories that have no active service inside
function prune(nodes: CatalogNode[]): CatalogNode[] {
  const result: CatalogNode[] = [];
  for (const node of nodes) {
    if (!node.isActive) continue;
    if (node.nodeType === 2) {
      result.push(node);
      continue;
    }
    const children = prune(node.children ?? []);
    if (children.length) result.push({ ...node, children });
  }
  return result;
}

function collectServices(nodes: CatalogNode[], into: CatalogNode[] = []): CatalogNode[] {
  for (const node of nodes) {
    if (node.nodeType === 2) into.push(node);
    else collectServices(node.children ?? [], into);
  }
  return into;
}

// The services tree is loaded once and shared by the home page sections and the footer
@Injectable({ providedIn: 'root' })
export class CatalogStore {
  private http = inject(HttpClient);
  private auth = inject(Auth);
  private attempt = signal(0);

  private result = toSignal(
    toObservable(computed(() => ({ token: this.auth.token(), attempt: this.attempt() }))).pipe(
      switchMap(() =>
        this.http
          .get<ApiResponse<CatalogNode[]> | CatalogNode[]>(
            `${environment.mainApiUrl}/CategoryService/GetCatalogNodes`
          )
          .pipe(
            map(res => ({ nodes: Array.isArray(res) ? res : (res.data ?? []), failed: false })),
            catchError(() => of({ nodes: [] as CatalogNode[], failed: true }))
          )
      )
    ),
    { initialValue: null }
  );

  loading = computed(() => this.result() === null);
  failed = computed(() => this.result()?.failed ?? false);
  tree = computed(() => prune(this.result()?.nodes ?? []));
  services = computed(() => collectServices(this.tree()));

  reload() {
    this.attempt.update(n => n + 1);
  }
}
