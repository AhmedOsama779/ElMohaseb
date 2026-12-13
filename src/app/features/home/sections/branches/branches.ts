import { Component, computed, inject } from '@angular/core';
import { ContactStore } from '../../../../core/services/contact-store';
import { safeHttpUrl } from '../../../../shared/utils/safe-url';

@Component({
  selector: 'app-branches',
  templateUrl: './branches.html',
  styleUrl: './branches.scss',
})
export class Branches {
  private contactStore = inject(ContactStore);

  branches = computed(() =>
    (this.contactStore.contact()?.locations ?? []).map(location => ({
      name: location.locationName,
      address: location.address,
      mapUrl: safeHttpUrl(location.mapUrl),
    }))
  );
}
