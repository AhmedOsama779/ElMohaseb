import { Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { LoginPrompt } from '../../../core/services/login-prompt';

@Component({
  selector: 'app-login-prompt',
  templateUrl: './login-prompt.html',
  styleUrl: './login-prompt.scss',
  host: { '(document:keydown)': 'onKey($event)' },
})
export class LoginPromptDialog {
  prompt = inject(LoginPrompt);
  private box = viewChild<ElementRef<HTMLElement>>('box');
  private primary = viewChild<ElementRef<HTMLButtonElement>>('primary');
  private lastFocused: HTMLElement | null = null;

  constructor() {
    effect(() => {
      if (this.prompt.isOpen()) {
        this.lastFocused = document.activeElement as HTMLElement | null;
        document.body.style.overflow = 'hidden';                       // the page behind does not scroll
        setTimeout(() => this.primary()?.nativeElement.focus());       // keyboard users land on the main button
      } else {
        document.body.style.overflow = '';
        this.lastFocused?.focus?.();                                   // and go back to where they were
        this.lastFocused = null;
      }
    });
  }

  onBackdrop(event: MouseEvent) {
    if (event.target === event.currentTarget) this.prompt.close();     // a click outside the box closes it
  }

  onKey(event: KeyboardEvent) {
    if (!this.prompt.isOpen()) return;
    if (event.key === 'Escape') {
      this.prompt.close();
      return;
    }
    if (event.key === 'Tab') {
      // keep the Tab key inside the pop-up
      const buttons = Array.from(this.box()?.nativeElement.querySelectorAll<HTMLElement>('button') ?? []);
      if (!buttons.length) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }
}
