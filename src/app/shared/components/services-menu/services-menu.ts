import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CatalogNode } from '../../../core/models/catalog.models';
import { Auth } from '../../../core/services/auth';
import { CatalogStore } from '../../../core/services/catalog-store';
import { LoginPrompt } from '../../../core/services/login-prompt';

interface MenuRow {
  node: CatalogNode;
  depth: number;
  isCategory: boolean;
  open: boolean;
}

// The list that opens under "الخدمات" in the navbar: categories open inside categories, like on the home page
@Component({
  selector: 'app-services-menu',
  imports: [DecimalPipe],
  templateUrl: './services-menu.html',
  styleUrl: './services-menu.scss',
})
export class ServicesMenu {
  store = inject(CatalogStore);
  auth = inject(Auth);
  private router = inject(Router);
  private loginPrompt = inject(LoginPrompt);

  // Tells the navbar to close the menu
  picked = output<void>();

  expanded = signal<ReadonlySet<number>>(new Set());

  rows = computed(() => {
    // Visitors who are not logged in only see the main categories, never what is inside them
    const open: ReadonlySet<number> = this.auth.isLoggedIn() ? this.expanded() : new Set<number>();
    const result: MenuRow[] = [];
    const walk = (nodes: CatalogNode[], depth: number) => {
      for (const node of nodes) {
        const isCategory = node.nodeType !== 2;
        const isOpen = isCategory && open.has(node.id);
        result.push({ node, depth, isCategory, open: isOpen });
        if (isOpen) walk(node.children ?? [], depth + 1);
      }
    };
    walk(this.store.tree(), 0);
    return result;
  });

  toggle(id: number) {
    if (!this.auth.isLoggedIn()) {
      // Without an account we don't know the visitor's country: close the list and ask them to log in
      this.picked.emit();
      this.loginPrompt.require({
        returnUrl: '/home#services',
        message: 'يلزم تسجيل الدخول لعرض الخدمات التفصيلية وأسعارها.',
      });
      return;
    }
    const next = new Set(this.expanded());
    if (!next.delete(id)) next.add(id);
    this.expanded.set(next);
  }

  // For now a service in the menu takes the visitor to the services section of the home page.
  // TODO: when "طلب الخدمة" is connected, send the visitor to the order of this service instead.
  openService(_node: CatalogNode) {
    this.picked.emit();
    this.router.navigate(['/home'], { fragment: 'services' });
  }
}
