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
  dragging = signal(false);               // true while a finger or the mouse is dragging the strip
  dragX = signal(0);                      // how far it has been dragged, in pixels
  brokenLogos = signal<number[]>([]);     // clients whose logo failed to load

  canSlide = computed(() => this.clients().length > this.perView());
  pages = computed(() => Math.max(1, Math.ceil(this.clients().length / this.perView())));
  dots = computed(() => Array.from({ length: this.pages() }, (_, i) => i));

  // Index of the first visible card. The last page is clamped so it never shows empty space.
  private offset = computed(() =>
    Math.min(this.page() * this.perView(), Math.max(0, this.clients().length - this.perView()))
  );
  // The page is right-to-left, so a positive shift reveals the next cards on the left
  trackTransform = computed(() => {
    const base = this.offset() * (100 / this.perView());
    return this.dragX() ? `translateX(calc(${base}% + ${this.dragX()}px))` : `translateX(${base}%)`;
  });

  private pressed = false;
  private startX = 0;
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

  // ---------- dragging with a finger or the mouse ----------
  onPointerDown(event: PointerEvent) {
    if (!this.canSlide() || (event.pointerType === 'mouse' && event.button !== 0)) return;
    this.pressed = true;
    this.startX = event.clientX;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  onPointerMove(event: PointerEvent) {
    if (!this.pressed) return;
    let dx = event.clientX - this.startX;
    if (!this.dragging() && Math.abs(dx) < 6) return;   // a tiny movement is not a drag
    this.dragging.set(true);
    // The page is right-to-left: dragging to the right shows the NEXT cards.
    // Past the first or last cards the strip resists, so it feels like a real edge.
    const atLast = this.page() === this.pages() - 1;
    const atFirst = this.page() === 0;
    if ((dx > 0 && atLast) || (dx < 0 && atFirst)) dx *= 0.3;
    this.dragX.set(dx);
  }

  onPointerUp(event: PointerEvent) {
    if (!this.pressed) return;
    this.pressed = false;
    const dx = event.clientX - this.startX;
    const width = (event.currentTarget as HTMLElement).clientWidth;
    const limit = Math.max(40, width * 0.12);   // how far you must drag to change cards
    this.dragging.set(false);
    this.dragX.set(0);
    if (dx > limit) this.advance();
    else if (dx < -limit) this.page.update(p => (p - 1 + this.pages()) % this.pages());
    this.startTimer();   // the automatic sliding starts counting again from zero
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
      if (!this.paused() && !this.dragging() && this.canSlide()) this.advance();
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
