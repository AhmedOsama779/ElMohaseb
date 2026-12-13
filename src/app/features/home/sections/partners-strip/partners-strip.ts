import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ClientItem } from '../../../../core/models/api.models';
import { Clients } from '../../../../core/services/clients';
import { toProxyUrl } from '../../../../shared/utils/url';

const AUTOPLAY_MS = 4000;

@Component({
  selector: 'app-partners-strip',
  templateUrl: './partners-strip.html',
  styleUrl: './partners-strip.scss',
  host: { '(window:resize)': 'onResize()' },
})
export class PartnersStrip {
  private clientsService = inject(Clients);

  toProxyUrl = toProxyUrl;
  clients = signal<ClientItem[]>([]);
  perView = signal(this.calcPerView());   // how many cards fit on screen
  page = signal(0);
  paused = signal(false);                 // true while the mouse is over the strip
  brokenLogos = signal<number[]>([]);     // clients whose logo failed to load

  canSlide = computed(() => this.clients().length > this.perView());
  pages = computed(() => Math.max(1, Math.ceil(this.clients().length / this.perView())));
  dots = computed(() => Array.from({ length: this.pages() }, (_, i) => i));

  // Index of the first visible card. The last page is clamped so it never shows empty space.
  private offset = computed(() =>
    Math.min(this.page() * this.perView(), Math.max(0, this.clients().length - this.perView()))
  );
  // The page is right-to-left, so a positive shift reveals the next cards on the left
  trackTransform = computed(() => `translateX(${this.offset() * (100 / this.perView())}%)`);

  private timer: ReturnType<typeof setInterval> | null = null;
  private reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  constructor() {
    // The strip is a bonus: if it can't load, the section is simply not shown
    this.clientsService.getAll(1, 50).subscribe({
      next: page => this.clients.set(page.items ?? []),
      error: () => this.clients.set([]),
    });

    this.startTimer();
    inject(DestroyRef).onDestroy(() => this.stopTimer());
  }

  // The visitor's click restarts the countdown from zero
  goTo(index: number) {
    this.page.set(index);
    this.startTimer();
  }

  onResize() {
    this.perView.set(this.calcPerView());
    this.page.update(p => Math.min(p, this.pages() - 1));
  }

  isBroken(id: number) {
    return this.brokenLogos().includes(id);
  }

  markBroken(id: number) {
    this.brokenLogos.update(list => [...list, id]);
  }

  private advance() {
    this.page.update(p => (p + 1) % this.pages());
  }

  private startTimer() {
    this.stopTimer();
    if (this.reduceMotion) return;
    this.timer = setInterval(() => {
      if (!this.paused() && this.canSlide()) this.advance();
    }, AUTOPLAY_MS);
  }

  private stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private calcPerView(): number {
    const width = window.innerWidth;
    if (width >= 1000) return 4;
    if (width >= 700) return 3;
    if (width >= 480) return 2;
    return 1;
  }
}
