import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogStore } from '../../../core/services/catalog-store';
import { ContactStore } from '../../../core/services/contact-store';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  private catalog = inject(CatalogStore);
  private contactStore = inject(ContactStore);

  contact = this.contactStore.contact;
  year = new Date().getFullYear();

  // The main categories of the services tree
  sections = computed(() => this.catalog.tree().map(node => node.name));
  address = computed(() => this.contact()?.locations?.[0]?.address ?? null);
  hours = computed(() => {
    const c = this.contact();
    const text = [c?.workingDays, c?.workingTimes].filter(Boolean).join(' ، ');
    return text || null;
  });
}
