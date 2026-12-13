import { Injectable, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';
import { Auth } from './auth';
import { Catalog } from './catalog';

// The contact data (phones, email, branches) is loaded once and shared by the branches section and the footer.
// It is loaded again when the visitor logs in or out, because the API may need a token.
@Injectable({ providedIn: 'root' })
export class ContactStore {
  private auth = inject(Auth);
  private catalog = inject(Catalog);

  contact = toSignal(
    toObservable(this.auth.token).pipe(
      switchMap(() => this.catalog.getContact().pipe(catchError(() => of(null))))
    ),
    { initialValue: null }
  );
}
