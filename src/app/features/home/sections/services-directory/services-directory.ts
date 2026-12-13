import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { CatalogNode } from '../../../../core/models/catalog.models';
import { CatalogStore } from '../../../../core/services/catalog-store';
import { toProxyUrl } from '../../../../shared/utils/url';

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
  toProxyUrl = toProxyUrl;

  expanded = signal<ReadonlySet<number>>(new Set());
  private started = false;

  // Flat list of what is visible right now: children only appear under open categories
  rows = computed(() => {
    const open = this.expanded();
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
      if (!this.started && tree.length) {
        this.started = true;
        this.expanded.set(new Set([tree[0].id]));
      }
    });
  }

  toggle(id: number) {
    const next = new Set(this.expanded());
    if (!next.delete(id)) next.add(id);
    this.expanded.set(next);
  }

  expandAll() {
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

  collapseAll() {
    this.expanded.set(new Set());
  }

  hideImage(event: Event) {
    (event.target as HTMLElement).style.display = 'none';
  }

  // TODO: the "طلب الخدمة" button does nothing yet; it will be connected to the order flow later
  requestService(_node: CatalogNode) {}
}
