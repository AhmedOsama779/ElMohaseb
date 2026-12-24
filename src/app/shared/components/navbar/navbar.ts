import { Component, ElementRef, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { LoginPromptDialog } from '../login-prompt/login-prompt';
import { ServicesMenu } from '../services-menu/services-menu';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, ServicesMenu, LoginPromptDialog],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  host: { '(document:click)': 'onDocumentClick($event)' },
})
export class Navbar {
  auth = inject(Auth);
  private router = inject(Router);
  private el = inject(ElementRef<HTMLElement>);

  menuOpen = signal(false);       // the user menu
  mobileOpen = signal(false);     // the links menu on phones
  servicesOpen = signal(false);   // the "الخدمات" drop-down

  // Close the menus when the user clicks anywhere outside the navbar
  onDocumentClick(event: MouseEvent) {
    if (!this.el.nativeElement.contains(event.target as Node)) this.closeMenus();
  }

  closeMenus() {
    this.menuOpen.set(false);
    this.mobileOpen.set(false);
    this.servicesOpen.set(false);
  }

  toggleServices() {
    this.servicesOpen.set(!this.servicesOpen());
    this.menuOpen.set(false);
  }

  logout() {
    this.auth.signOut();
    this.closeMenus();
    // replaceUrl removes the page you were on from the history, so Back can't return to it
    this.router.navigateByUrl('/home', { replaceUrl: true });
  }
}
