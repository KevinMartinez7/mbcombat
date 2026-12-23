import { AfterViewInit, Directive, ElementRef, OnDestroy, inject } from '@angular/core';

const REVEAL_TARGETS = [
  'section',
  '.event-spotlight',
  '.event-tabs',
  '.events-list-heading',
  '.upcoming-fight-card',
  '.event-card',
  '.roster-section',
  '.roster-note',
  '.vlog-featured',
  '.vlog-filter-heading',
  '.vlog-filters',
  '.vlog-card',
  '.vlog-reel-card',
  '.vlog-social-card',
  '.vlog-join',
  '.catalog-heading',
  '.product-card',
  '.articles-contact',
].join(', ');

@Directive({
  selector: '[appScrollReveal]',
  standalone: true,
})
export class ScrollRevealDirective implements AfterViewInit, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private revealObserver: IntersectionObserver | null = null;
  private mutationObserver: MutationObserver | null = null;
  private revealFrame: number | null = null;

  ngAfterViewInit(): void {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this.revealFrame = requestAnimationFrame(() => {
      this.revealFrame = requestAnimationFrame(() => {
        this.revealObserver = new IntersectionObserver((entries, observer) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });

        this.observeTargets();
        this.mutationObserver = new MutationObserver(() => this.observeTargets());
        this.mutationObserver.observe(this.host.nativeElement, { childList: true, subtree: true });
      });
    });
  }

  ngOnDestroy(): void {
    if (this.revealFrame !== null) cancelAnimationFrame(this.revealFrame);
    this.revealObserver?.disconnect();
    this.mutationObserver?.disconnect();
  }

  private observeTargets(): void {
    const targets = this.host.nativeElement.querySelectorAll<HTMLElement>(REVEAL_TARGETS);
    targets.forEach((element, index) => {
      if (element.classList.contains('site-scroll-reveal')) return;
      element.classList.add('site-scroll-reveal');
      element.style.setProperty('--site-reveal-order', String(index % 4));
      this.revealObserver?.observe(element);
    });
  }
}
