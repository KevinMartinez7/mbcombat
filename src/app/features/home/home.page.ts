import { AfterViewInit, ChangeDetectionStrategy, Component, computed, ElementRef, inject, OnDestroy, signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { SiteFooterComponent } from '../../shared/site-footer.component';
import { SiteHeaderComponent } from '../../shared/site-header.component';
import { whatsappUrl } from '../../core/contact.util';
import { DISCIPLINES, MIGUEL_BADONE, MUAY_THAI, TRAINING_SCHEDULE, WEEKDAYS } from '../../core/disciplines.data';
import { Discipline, TrainingScheduleEntry, WeekdayKey } from '../../core/discipline.model';

interface ScheduleSessionView {
  readonly id: string;
  readonly daysLabel: string;
  readonly timeLabel: string;
}

interface ScheduleGroupView {
  readonly id: string;
  readonly name: string;
  readonly academy: string;
  readonly accent: string;
  readonly status: string;
  readonly contactUrl: string;
  readonly sessions: readonly ScheduleSessionView[];
}

type DayFilter = 'all' | WeekdayKey;

const DAY_FILTERS: readonly { readonly value: DayFilter; readonly label: string }[] = [
  { value: 'all', label: 'Todos los días' },
  { value: 'mon', label: 'Lunes' },
  { value: 'tue', label: 'Martes' },
  { value: 'wed', label: 'Miércoles' },
  { value: 'thu', label: 'Jueves' },
  { value: 'fri', label: 'Viernes' },
];

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, SiteHeaderComponent, SiteFooterComponent],
  templateUrl: './home.page.html',
  styleUrl: './home.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage implements AfterViewInit, OnDestroy {
  readonly disciplines = DISCIPLINES;
  readonly muayThaiCardImage = 'assets/imagenes-propias/editadas/thai/DSC01243-grade-v1.jpg';
  readonly muayThaiCardImageAlt = 'Practicante de Muay Thai lanza una patada durante el entrenamiento';
  readonly paosCardImage = 'assets/imagenes-propias/editadas/thai/BAGS-PADS-WhatsApp-18d29-54-grade-v1.jpg';
  readonly paosCardImageAlt = 'Entrenamiento de Muay Thai con guantes y paos';
  readonly mmaCardImage = 'assets/imagenes-propias/editadas/MMA/DSC01281-grade-v1.jpg';
  readonly mmaCardImageAlt = 'Dos peleadores entrenan grappling en el suelo';
  readonly oneToOneCardImage = 'assets/imagenes-propias/editadas/thai/PERSONALIZADO-WhatsApp-18.29.5hjkhj3-grade-v1.jpg';
  readonly oneToOneCardImageAlt = 'Entrenamiento individual de Muay Thai con trabajo de patada y paos';
  readonly heroImages = [
    { id: 'thai-action', src: 'assets/imagenes-propias/editadas/thai/DSC01255-grade-v1.jpg', objectPosition: '55% center' },
    { id: 'mma-grappling-standup', src: 'assets/imagenes-propias/editadas/MMA/DSC01313-grade-v1.jpg', objectPosition: '50% center' },
    { id: 'paos-action', src: 'assets/imagenes-propias/editadas/thai/DSC01244-grade-v1.jpg', objectPosition: '48% center' },
    { id: 'mma-grappling-ground', src: 'assets/imagenes-propias/editadas/MMA/DSC01283-grade-v1.jpg', objectPosition: '50% center' },
  ] as const;
  readonly scheduledDisciplines = DISCIPLINES.filter((discipline) => TRAINING_SCHEDULE.some((entry) => entry.disciplineSlug === discipline.slug));
  readonly days = DAY_FILTERS;
  readonly selectedDiscipline = signal('all');
  readonly selectedDay = signal<DayFilter>('all');
  readonly scheduleGroups = computed(() => this.buildScheduleGroups());
  readonly trainingContactUrl = whatsappUrl(MIGUEL_BADONE, 'Muay Thai, MMA, BAGS & PADS y entrenamiento personalizado');
  private readonly meta = inject(Meta);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private revealObserver: IntersectionObserver | null = null;
  private revealFrame: number | null = null;

  constructor() {
    this.meta.updateTag({
      name: 'description',
      content: 'Conocé las disciplinas de Miguel Badone: Muay Thai, MMA, BAGS & PADS y entrenamiento personalizado en Paraguay 491. Consultá por WhatsApp',
    });
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const revealTargets = this.host.nativeElement.querySelectorAll<HTMLElement>(
      '.hero-content > *, .disciplines-heading, .discipline-card, .schedule-header, .schedule-card, .location-layout > *, .contact-heading, .contact-card, app-site-footer',
    );

    revealTargets.forEach((element) => {
      element.classList.add('scroll-reveal');
    });

    this.revealFrame = requestAnimationFrame(() => {
      this.revealFrame = requestAnimationFrame(() => {
        this.revealObserver = new IntersectionObserver((entries, observer) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });

        revealTargets.forEach((element) => this.revealObserver?.observe(element));
      });
    });
  }

  ngOnDestroy(): void {
    if (this.revealFrame !== null) cancelAnimationFrame(this.revealFrame);
    this.revealObserver?.disconnect();
  }

  setDisciplineFilter(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedDiscipline.set(value === 'all' || this.scheduledDisciplines.some((discipline) => discipline.slug === value) ? value : 'all');
  }

  setDayFilter(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedDay.set(this.days.some((day) => day.value === value) ? value as DayFilter : 'all');
  }

  private buildScheduleGroups(): readonly ScheduleGroupView[] {
    const selectedDiscipline = this.selectedDiscipline();
    const selectedDay = this.selectedDay();
    const groups = new Map<string, { readonly discipline: Discipline; readonly category: string; readonly entries: TrainingScheduleEntry[] }>();

    for (const entry of TRAINING_SCHEDULE) {
      if (selectedDiscipline !== 'all' && entry.disciplineSlug !== selectedDiscipline) continue;
      if (selectedDay !== 'all' && !entry.days.includes(selectedDay)) continue;
      const discipline = this.disciplines.find((item) => item.slug === entry.disciplineSlug);
      if (!discipline) continue;
      const category = discipline.name;
      const groupId = `${discipline.slug}:${category}`;
      const group = groups.get(groupId);
      if (group) group.entries.push(entry);
      else groups.set(groupId, { discipline, category, entries: [entry] });
    }

    return Array.from(groups.entries()).map(([id, group]) => {
      const effectiveFrom = group.entries.find((entry) => entry.validity === 'effective-from')?.effectiveFrom;
      const status = effectiveFrom
        ? `Desde ${new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${effectiveFrom}T00:00:00Z`))}`
        : group.entries.every((entry) => entry.validity === 'confirmed')
          ? 'Horario confirmado'
          : 'Orientativo · confirmar vigencia';
      return {
        id,
        name: group.category,
        academy: group.discipline.academy,
        accent: group.discipline.accent,
        status,
        contactUrl: whatsappUrl(group.discipline.contact, group.category),
        sessions: group.entries.map((entry) => ({
          id: entry.id,
          daysLabel: entry.days.filter((day) => selectedDay === 'all' || day === selectedDay).map((day) => WEEKDAYS[day]).join(' · '),
          timeLabel: entry.end ? `${entry.start} — ${entry.end}` : entry.start,
        })),
      };
    });
  }
}
