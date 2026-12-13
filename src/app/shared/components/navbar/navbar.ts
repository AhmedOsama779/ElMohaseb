import { Component, ElementRef, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  host: { '(document:click)': 'onDocumentClick($event)' },
})
export class Navbar {
  auth = inject(Auth);
  private router = inject(Router);
  private el = inject(ElementRef<HTMLElement>);

  menuOpen = signal(false);     // the user menu
  mobileOpen = signal(false);   // the links menu on phones

  // Close the menus when the user clicks anywhere outside the navbar
  onDocumentClick(event: MouseEvent) {
    if (!this.el.nativeElement.contains(event.target as Node)) {
      this.menuOpen.set(false);
      this.mobileOpen.set(false);
    }
  }

  // If the logo file is missing, hide the broken image icon
  hideLogo(event: Event) {
    (event.target as HTMLElement).style.display = 'none';
  }

  logout() {
    this.auth.signOut();
    this.menuOpen.set(false);
    this.mobileOpen.set(false);
    // replaceUrl removes the page you were on from the history, so Back can't return to it
    this.router.navigateByUrl('/home', { replaceUrl: true });
  }
}
