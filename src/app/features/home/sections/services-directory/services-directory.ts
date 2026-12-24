import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { CatalogNode } from '../../../../core/models/catalog.models';
import { Auth } from '../../../../core/services/auth';
import { CatalogStore } from '../../../../core/services/catalog-store';
import { LoginPrompt } from '../../../../core/services/login-prompt';

// One visible line of the directory: a category or a service, and how deep it is in the tree
interface Row {
  node: CatalogNode;
  depth: number;
  isCategory: boolean;
  open: boolean;
}

@Component({
  selector: 'app-services-directory',
  imports: [DecimalPipe],
  templateUrl: './services-directory.html',
  styleUrl: './services-directory.scss',
})
export class ServicesDirectory {
  store = inject(CatalogStore);
  auth = inject(Auth);
  private loginPrompt = inject(LoginPrompt);

  expanded = signal<ReadonlySet<number>>(new Set());
  brokenIcons = signal<number[]>([]);   // service icons that failed to load
  private started = false;

  // Flat list of what is visible right now: children only appear under open categories
  rows = computed(() => {
    // Visitors who are not logged in only ever see the main categories, never what is inside them
    const open: ReadonlySet<number> = this.auth.isLoggedIn() ? this.expanded() : new Set<number>();
    const result: Row[] = [];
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

  constructor() {
    // When the tree first arrives, open the first main category so the page doesn't look empty
    effect(() => {
      const tree = this.store.tree();
      if (!this.started && tree.length && this.auth.isLoggedIn()) {
        this.started = true;
        this.expanded.set(new Set([tree[0].id]));
      }
    });
  }

  toggle(id: number) {
    if (!this.askToLogin()) return;
    const next = new Set(this.expanded());
    if (!next.delete(id)) next.add(id);
    this.expanded.set(next);
  }

  expandAll() {
    if (!this.askToLogin()) return;

    const ids = new Set<number>();
    const walk = (nodes: CatalogNode[]) => {
      for (const node of nodes) {
        if (node.nodeType !== 2) {
          ids.add(node.id);
          walk(node.children ?? []);
        }
      }
    };
    walk(this.store.tree());
    this.expanded.set(ids);
  }

  // Without an account we don't know the visitor's country, so the services (and their prices) stay hidden:
  // a pop-up asks them to log in, and after logging in they come back to this section
  private askToLogin(): boolean {
    return this.loginPrompt.require({
      returnUrl: '/home#services',
      message: 'يلزم تسجيل الدخول لعرض الخدمات التفصيلية وأسعارها.',
    });
  }

  collapseAll() {
    this.expanded.set(new Set());
  }

  // Built from the id, not from node.iconUrl: that one carries the backend's own address
  // (for example http://localhost:5148), which does not work on the visitor's computer
  iconSrc(node: CatalogNode): string {
    return `${environment.mainApiUrl}/CategoryService/${node.id}/icon`;
  }

  // A service shows its icon when it has one that loads, otherwise a plain default icon
  hasIcon(node: CatalogNode): boolean {
    return !!node.iconUrl && !this.brokenIcons().includes(node.id);
  }

  markIconBroken(id: number) {
    this.brokenIcons.update(list => [...list, id]);
  }

  hideImage(event: Event) {
    (event.target as HTMLElement).style.display = 'none';
  }

  // TODO: the "طلب الخدمة" button does nothing yet; it will be connected to the order flow later
  requestService(_node: CatalogNode) {}
}
