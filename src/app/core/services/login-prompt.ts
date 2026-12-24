import { Injectable, inject, signal } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { filter } from 'rxjs';
import { Auth } from './auth';

const DEFAULT_MESSAGE = 'يلزم تسجيل الدخول لمتابعة هذا الإجراء.';

// The pop-up that asks a visitor to log in (instead of sending them to the login page straight away).
// Use it like this:   if (!this.loginPrompt.require({ returnUrl: '/home#services' })) return;
@Injectable({ providedIn: 'root' })
export class LoginPrompt {
  private router = inject(Router);
  private auth = inject(Auth);

  isOpen = signal(false);
  message = signal(DEFAULT_MESSAGE);
  private returnUrl = '/home';

  constructor() {
    // moving to another page closes the pop-up
    this.router.events.pipe(filter(e => e instanceof NavigationStart)).subscribe(() => this.isOpen.set(false));
  }

  // true: the visitor is logged in, go on.  false: the pop-up is open, stop here.
  require(options?: { returnUrl?: string; message?: string }): boolean {
    if (this.auth.isLoggedIn()) return true;
    this.returnUrl = options?.returnUrl ?? this.router.url;
    this.message.set(options?.message ?? DEFAULT_MESSAGE);
    this.isOpen.set(true);
    return false;
  }

  close() {
    this.isOpen.set(false);
  }

  // The "تسجيل الدخول" button of the pop-up: after logging in the visitor comes back to where they were
  goToLogin() {
    this.isOpen.set(false);
    this.router.navigate(['/login'], { queryParams: { returnUrl: this.returnUrl } });
  }
}
