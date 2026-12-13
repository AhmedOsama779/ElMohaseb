import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ReviewRequest } from '../../../../core/models/catalog.models';
import { CatalogStore } from '../../../../core/services/catalog-store';
import { ContactStore } from '../../../../core/services/contact-store';
import { Reviews } from '../../../../core/services/reviews';

@Component({
  selector: 'app-reviews',
  imports: [ReactiveFormsModule],
  templateUrl: './reviews.html',
  styleUrl: './reviews.scss',
})
export class ReviewsSection {
  private fb = inject(FormBuilder);
  private reviewsApi = inject(Reviews);
  private catalog = inject(CatalogStore);
  private contactStore = inject(ContactStore);

  stars = [1, 2, 3, 4, 5];
  rate = signal(0);
  sending = signal(false);
  sent = signal(false);
  error = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    target: ['', Validators.required],   // "l:3" = branch number 3, "s:5" = service number 5
    customerName: ['', [Validators.required, Validators.maxLength(100)]],
    companyName: ['', Validators.maxLength(100)],
    comment: ['', [Validators.required, Validators.maxLength(1000)]],
  });

  // Branches can be reviewed only if the API gave them an id
  branches = computed(() =>
    (this.contactStore.contact()?.locations ?? []).filter(l => l.id != null)
  );
  services = this.catalog.services;

  rateLabel = computed(() => {
    const value = this.rate();
    if (!value) return 'اختر تقييمك';
    const word = value >= 4.5 ? 'ممتاز' : value >= 3.5 ? 'جيد جدًا' : value >= 2.5 ? 'جيد' : value >= 1.5 ? 'مقبول' : 'ضعيف';
    return `${word} (${value} من 5)`;
  });

  // How much of a star is filled: 0, 50 or 100 percent
  fill(star: number): number {
    return Math.max(0, Math.min(1, this.rate() - (star - 1))) * 100;
  }

  pick(event: MouseEvent, star: number) {
    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === 'rtl';
    // Distance from the start side of the star: the right edge in Arabic, the left edge otherwise
    const fromStart = rtl ? (rect.right - event.clientX) / rect.width : (event.clientX - rect.left) / rect.width;
    // detail is 0 when the star was activated with the keyboard: that always means a full star
    const half = event.detail !== 0 && fromStart < 0.5;
    this.rate.set(half ? star - 0.5 : star);
  }

  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.rate() < 0.5 || this.sending()) return;

    const value = this.form.getRawValue();
    const [kind, id] = value.target.split(':');
    const body: ReviewRequest = {
      reviewType: kind === 'l' ? 1 : 2,
      locationId: kind === 'l' ? Number(id) : null,
      serviceId: kind === 's' ? Number(id) : null,
      rate: this.rate(),
      customerName: value.customerName.trim(),
      companyName: value.companyName.trim(),
      comment: value.comment.trim(),
    };

    this.sending.set(true);
    this.error.set(null);
    this.reviewsApi.add(body).subscribe({
      next: () => {
        this.sending.set(false);
        this.sent.set(true);
      },
      error: (err: HttpErrorResponse) => {
        this.sending.set(false);
        const message = err.error?.message;
        this.error.set(typeof message === 'string' && message ? message : 'تعذر إرسال التقييم، حاول مرة أخرى');
      },
    });
  }

  another() {
    this.form.reset();
    this.rate.set(0);
    this.sent.set(false);
  }
}
