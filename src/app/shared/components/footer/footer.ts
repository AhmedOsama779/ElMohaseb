import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogStore } from '../../../core/services/catalog-store';
import { Auth } from '../../../core/services/auth';
import { ContactStore } from '../../../core/services/contact-store';
import { LoginPrompt } from '../../../core/services/login-prompt';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  private catalog = inject(CatalogStore);
  private contactStore = inject(ContactStore);
  private loginPrompt = inject(LoginPrompt);
  auth = inject(Auth);

  contact = this.contactStore.contact;
  year = new Date().getFullYear();

  // "طلباتي" is only for people with an account
  askToLogin() {
    this.loginPrompt.require({ returnUrl: '/orders', message: 'يلزم تسجيل الدخول لمتابعة طلباتك.' });
  }

  // The main categories of the services tree
  sections = computed(() => this.catalog.tree().map(node => node.name));
  address = computed(() => this.contact()?.locations?.[0]?.address ?? null);
  hours = computed(() => {
    const c = this.contact();
    const text = [c?.workingDays, c?.workingTimes].filter(Boolean).join(' ، ');
    return text || null;
  });
}
