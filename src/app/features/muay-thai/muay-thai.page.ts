import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, inject, OnDestroy } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { MUAY_THAI } from '../../core/disciplines.data';
import { whatsappUrl } from '../../core/contact.util';

@Component({
  standalone: true,
  selector: 'app-muay-thai-page',
  templateUrl: './muay-thai.page.html',
  styleUrl: './muay-thai.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuayThaiPage implements AfterViewInit, OnDestroy {
  readonly discipline = MUAY_THAI;
  readonly contactUrl = whatsappUrl(this.discipline.contact, this.discipline.name);
  readonly heroImage = 'url("/assets/imagenes-propias/alternativas/WhatsApp%20Image%202026-12-22%20at%2018.29.51.jpeg")';
  readonly instructors: Readonly<Record<string, { readonly name: string; readonly image: string; readonly alt: string; readonly position?: string }>> = {
    morning: {
      name: 'Lucas Jensen',
      image: 'assets/imagenes-propias/thai/DSC01238.JPG',
      alt: 'Lucas Jensen, profesor de Muay Thai',
    },
    midday: {
      name: 'Braian Silva',
      image: 'assets/imagenes-propias/thai/DSC01232.JPG',
      alt: 'Braian Silva, profesor de Muay Thai',
    },
    evening: {
      name: 'Miguel Badone',
      image: 'assets/imagenes-propias/thai/DSC01225.JPG',
      alt: 'Miguel Badone, profesor de Muay Thai',
      position: 'center top',
    },
  };
  private readonly meta = inject(Meta);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private revealObserver: IntersectionObserver | null = null;
  private revealFrame: number | null = null;

  constructor() {
    this.meta.updateTag({
      name: 'description',
      content: 'Muay Thai en Tandil con Thai Kombat y Miguel Badone. Consultá los horarios de diciembre y contactá al instructor.',
    });
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const targets = this.host.nativeElement.querySelectorAll<HTMLElement>('.reveal-on-scroll');
    targets.forEach((element) => element.classList.add('scroll-reveal'));
    this.revealFrame = requestAnimationFrame(() => {
      this.revealFrame = requestAnimationFrame(() => {
        this.revealObserver = new IntersectionObserver((entries, observer) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });
        targets.forEach((element) => this.revealObserver?.observe(element));
      });
    });
  }

  ngOnDestroy(): void {
    if (this.revealFrame !== null) cancelAnimationFrame(this.revealFrame);
    this.revealObserver?.disconnect();
  }

  scrollToSchedule(event: Event): void {
    event.preventDefault();
    document.getElementById('horarios')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

}
