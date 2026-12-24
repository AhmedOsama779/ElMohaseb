import { Component, computed, inject, signal } from '@angular/core';
import { timeout } from 'rxjs';
import { HeaderApi, HeaderInfo } from '../../../../core/services/header';
import { rebaseApiUrl } from '../../../../shared/utils/api-url';

// Shown when the server has nothing (or can't be reached)
const DEFAULT_TITLE = 'إدارة أعمالك المالية وتأسيس شركتك بدقة وموثوقية فائقة';
const DEFAULT_TEXT =
  'منصة المحاسب تجمع بين الخبرة المالية والمحاسبية لتنفيذ إجراءات التأسيس القانوني، وإدارة الضرائب، وإعداد دراسات الجدوى بكل سلاسة وأمانة.';
const DEFAULT_COVER = 'hero.jpg';

@Component({
  selector: 'app-hero',
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  private api = inject(HeaderApi);

  private header = signal<HeaderInfo | null>(null);
  private answered = signal(false);       // the server's answer (or its failure) has arrived
  private coverBroken = signal(false);

  title = computed(() => this.header()?.title?.trim() || DEFAULT_TITLE);
  description = computed(() => this.header()?.description?.trim() || DEFAULT_TEXT);

  // The picture waits for the answer, so the page never flashes the old picture before the new one
  cover = computed(() => {
    if (!this.answered()) return null;
    const url = this.header()?.cover;
    return url && !this.coverBroken() ? rebaseApiUrl(url) : DEFAULT_COVER;
  });

  constructor() {
    this.api.get().pipe(timeout(5000)).subscribe({
      next: res => {
        this.header.set(res?.data ?? null);
        this.answered.set(true);
      },
      error: () => this.answered.set(true),   // keep the default picture and text
    });
  }

  // If the cover from the server can't be loaded, go back to the default picture
  onCoverError() {
    this.coverBroken.set(true);
  }
}
