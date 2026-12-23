import { AfterViewInit, ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, OnDestroy } from '@angular/core';
import { UpperCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Meta } from '@angular/platform-browser';
import { DISCIPLINES } from '../../core/disciplines.data';
import { whatsappUrl } from '../../core/contact.util';

interface DisciplineFeature { readonly title: string; readonly description: string; }
interface DisciplineStat { readonly value: string; readonly label: string; readonly detail: string; }
interface DisciplineInstructor { readonly name: string; readonly image: string; readonly alt: string; }

const INSTRUCTORS_BY_DISCIPLINE: Readonly<Record<string, Readonly<Record<string, DisciplineInstructor>>>> = {
  'prometeo-mma': {
    'mma-morning': { name: 'Lucas Jensen', image: 'assets/imagenes-propias/MMA/DSC01321.JPG', alt: 'Lucas Jensen, profesor de MMA' },
    'mma-afternoon': { name: 'Braian Silva', image: 'assets/imagenes-propias/MMA/DSC01353.JPG', alt: 'Braian Silva, profesor de MMA' },
    'mma-evening': { name: 'Miguel Badone', image: 'assets/imagenes-propias/MMA/DSC01319.JPG', alt: 'Miguel Badone, profesor de MMA' },
  },
  paos: {
    'bags-pads-morning': { name: 'Lucas Jensen', image: 'assets/imagenes-propias/MMA/DSC01324.JPG', alt: 'Lucas Jensen en posición de guardia, profesor de BAGS & PADS' },
    'bags-pads-evening': { name: 'Miguel Badone', image: 'assets/imagenes-propias/MMA/DSC01319.JPG', alt: 'Miguel Badone con los brazos cruzados, profesor de BAGS & PADS' },
  },
};

interface HeroPortrait { readonly name: string; readonly image: string; readonly alt: string; readonly position: string; }
const MMA_HERO_PORTRAITS: readonly HeroPortrait[] = [
  { name: 'Lucas Jensen', image: 'assets/imagenes-propias/MMA/DSC01324.JPG', alt: 'Lucas Jensen, profesor de MMA', position: 'center 12%' },
  { name: 'Braian Silva', image: 'assets/imagenes-propias/MMA/DSC01355.JPG', alt: 'Braian Silva, profesor de MMA', position: 'center 12%' },
  { name: 'Miguel Badone', image: 'assets/imagenes-propias/MMA/DSC01319.JPG', alt: 'Miguel Badone, profesor de MMA', position: 'center 12%' },
];

interface DisciplinePageContent {
  readonly logo: string;
  readonly logoAlt: string;
  readonly imageAlt: string;
  readonly teamImage?: string;
  readonly teamImageAlt?: string;
  readonly heroKicker: string;
  readonly heroLineOne: string;
  readonly heroAccentOne: string;
  readonly heroLineTwo: string;
  readonly heroAccentTwo: string;
  readonly heroDescription: string;
  readonly heroTagline: string;
  readonly heroVertical: string;
  readonly artLabel: string;
  readonly shortSectionName: string;
  readonly stats: readonly DisciplineStat[];
  readonly introKicker: string;
  readonly introLineOne: string;
  readonly introLineTwo: string;
  readonly introAccent: string;
  readonly introParagraphs: readonly string[];
  readonly features: readonly DisciplineFeature[];
  readonly scheduleStatus: string;
  readonly scheduleDescription: string;
  readonly scheduleEmpty: string;
  readonly teamImageLabel: string;
  readonly teamKicker: string;
  readonly teamTitleOne: string;
  readonly teamTitleTwo: string;
  readonly teamDescription: string;
}

const PAGE_CONTENT: Readonly<Record<string, DisciplinePageContent>> = {
  'prometeo-mma': {
    logo: 'assets/imagenes/logo1.jpeg', logoAlt: 'Logo de Prometeo MMA', imageAlt: 'Entrenamiento de MMA en Prometeo MMA',
    heroKicker: 'MMA · ENTRENAMIENTO EN TANDIL', heroLineOne: 'GOLPEO, LUCHA', heroAccentOne: 'Y CONTROL.', heroLineTwo: 'ENTRENÁ PARA', heroAccentTwo: 'TODO.',
    heroDescription: 'Conocé la propuesta de MMA de Prometeo y consultá por los horarios vigentes para sumarte al equipo.',
    heroTagline: 'TÉCNICA, PREPARACIÓN Y CONSTANCIA.', heroVertical: 'MMA · TÉCNICA · COMBATE', artLabel: 'MMA', shortSectionName: 'MMA',
    stats: [
      { value: 'MMA', label: 'DISCIPLINA', detail: 'ARTES MARCIALES MIXTAS' },
      { value: '03', label: 'FRANJAS', detail: 'HORARIOS ORIENTATIVOS' },
      { value: '01', label: 'EQUIPO', detail: 'PROMETEO MMA' },
    ],
    introKicker: 'MMA EN PROMETEO', introLineOne: 'UNA PRÁCTICA', introLineTwo: 'DE', introAccent: 'COMBATE.',
    introParagraphs: ['El MMA reúne distintas herramientas de combate en una misma práctica. Consultá con el equipo qué clases y niveles están disponibles antes de comenzar.', 'Los horarios publicados son orientativos y pueden cambiar. Escribile a Miguel para confirmar la vigencia y conocer la propuesta.'],
    features: [
      { title: 'TÉCNICA', description: 'Aprendizaje progresivo de herramientas propias de las artes marciales mixtas.' },
      { title: 'PREPARACIÓN', description: 'Práctica física y técnica para acompañar tu desarrollo en el deporte.' },
      { title: 'EQUIPO', description: 'Entrená junto a la comunidad de Prometeo MMA en Tandil.' },
    ],
    scheduleStatus: 'HORARIOS ORIENTATIVOS', scheduleDescription: 'Franjas horarias de referencia. Confirmá los días y horarios con Miguel antes de acercarte.',
    scheduleEmpty: 'Consultá con Miguel para coordinar los horarios disponibles.',
    teamImageLabel: 'EQUIPO', teamKicker: 'CONOCÉ LA PROPUESTA', teamTitleOne: 'PROMETEO', teamTitleTwo: 'MMA.',
    teamDescription: 'Prometeo MMA forma parte de las propuestas de entrenamiento del equipo en Tandil. Contactate para consultar por las clases, los niveles y los horarios vigentes.',
  },
  paos: {
    logo: 'assets/imagenes/logo6.jpeg', logoAlt: 'Logo de Miguel Badone Combat Team', imageAlt: 'Practicante de kickboxing entrena con paos, imagen ilustrativa',
    heroKicker: 'BAGS & PADS · ENTRENAMIENTO DE STRIKING', heroLineOne: 'TÉCNICA EN', heroAccentOne: 'CADA GOLPE.', heroLineTwo: 'ENTRENÁ CON', heroAccentTwo: 'PAOS.',
    heroDescription: 'Sesiones de striking y trabajo técnico con paos para entrenar tu golpeo.',
    heroTagline: 'ENFOQUE, RITMO Y PRECISIÓN.', heroVertical: 'STRIKING · TÉCNICA · PAOS', artLabel: 'ENTRENAMIENTO', shortSectionName: 'BAGS & PADS',
    stats: [
      { value: '05', label: 'DÍAS', detail: 'DE LUNES A VIERNES' },
      { value: '02', label: 'FRANJAS', detail: 'MAÑANA Y NOCHE' },
      { value: '01', label: 'PROPUESTA', detail: 'BAGS & PADS' },
    ],
    introKicker: 'TRABAJO CON PAOS', introLineOne: 'MEJORÁ TU', introLineTwo: 'TÉCNICA DE', introAccent: 'GOLPEO.',
    introParagraphs: ['BAGS & PADS es una propuesta de striking con trabajo técnico usando paos.', 'Elegí la franja que te quede cómoda y escribile a Miguel para consultar cupos y detalles.'],
    features: [
      { title: 'GOLPEO', description: 'Práctica de golpes y combinaciones con paos.' },
      { title: 'RITMO', description: 'Trabajo de coordinación, distancia y tiempo de respuesta.' },
      { title: 'TÉCNICA', description: 'Repetición y corrección para afianzar los movimientos.' },
    ],
    scheduleStatus: 'HORARIOS CONFIRMADOS', scheduleDescription: 'Elegí una de las dos franjas semanales de BAGS & PADS.',
    scheduleEmpty: 'Consultá con Miguel para coordinar los horarios disponibles.',
    teamImageLabel: 'BAGS & PADS', teamKicker: 'CONOCÉ EL ENTRENAMIENTO', teamTitleOne: 'TRABAJO', teamTitleTwo: 'CON PAOS.',
    teamDescription: 'Entrenamiento de striking orientado a la técnica de golpeo. Escribile a Miguel para consultar cómo sumarte a BAGS & PADS.',
  },
  'entrenamiento-personalizado': {
    logo: 'assets/imagenes/logo6.jpeg', logoAlt: 'Logo de Miguel Badone Combat Team', imageAlt: 'Entrenamiento personalizado dirigido por Miguel Badone',
    teamImage: 'assets/imagenes-propias/alternativas/WhatsApp Image 2026-12-22 at 18fd.29.54.jpeg', teamImageAlt: 'Miguel Badone con paos, profesor de entrenamiento personalizado',
    heroKicker: 'ENTRENAMIENTO PERSONALIZADO · TANDIL', heroLineOne: 'UN PLAN', heroAccentOne: 'PARA VOS.', heroLineTwo: 'ENTRENÁ A', heroAccentTwo: 'TU RITMO.',
    heroDescription: 'Sesiones personalizadas para trabajar tus objetivos con una propuesta coordinada con Miguel.',
    heroTagline: 'UNA PROPUESTA A TU MEDIDA.', heroVertical: 'ENTRENAMIENTO · TÉCNICA · PROGRESO', artLabel: 'PERSONALIZADO', shortSectionName: 'ENTRENAMIENTO PERSONALIZADO',
    stats: [
      { value: '1 A 1', label: 'MODALIDAD', detail: 'ATENCIÓN PERSONALIZADA' },
      { value: 'A MEDIDA', label: 'PROPUESTA', detail: 'SEGÚN TUS OBJETIVOS' },
      { value: 'FLEXIBLE', label: 'HORARIO', detail: 'A COORDINAR' },
    ],
    introKicker: 'ENTRENAMIENTO PERSONALIZADO', introLineOne: 'ENTRENÁ', introLineTwo: 'CON UN PLAN', introAccent: 'PROPIO.',
    introParagraphs: ['Una propuesta individual para enfocarte en tus objetivos y adaptar la práctica a tu experiencia.', 'Coordiná con Miguel el contenido, la disponibilidad y el horario de las sesiones.'],
    features: [
      { title: 'OBJETIVOS', description: 'Conversá qué querés trabajar y hacia dónde querés avanzar.' },
      { title: 'SESIÓN INDIVIDUAL', description: 'Un espacio de práctica con atención personalizada.' },
      { title: 'COORDINACIÓN', description: 'Días y horarios acordados según disponibilidad.' },
    ],
    scheduleStatus: 'HORARIOS PERSONALIZADOS', scheduleDescription: 'Las sesiones se coordinan de forma individual.',
    scheduleEmpty: 'El día y horario se definen con la persona interesada. Escribile a Miguel para coordinar.',
    teamImageLabel: 'PROFESOR', teamKicker: 'ENTRENAMIENTO PERSONALIZADO', teamTitleOne: 'MIGUEL', teamTitleTwo: 'BADONE.',
    teamDescription: 'Coordiná directamente con Miguel una sesión personalizada y definí los objetivos, los días y los horarios que mejor se adapten a vos.',
  },
};

@Component({
  selector: 'app-discipline-detail-page',
  standalone: true,
  imports: [RouterLink, UpperCasePipe],
  templateUrl: './discipline-detail.page.html',
  styleUrl: './discipline-detail.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DisciplineDetailPage implements AfterViewInit, OnDestroy {
  readonly mmaHeroPortraits = MMA_HERO_PORTRAITS;
  readonly slug = input<string>('');
  readonly discipline = computed(() => DISCIPLINES.find((item) => item.slug === this.slug()));
  readonly content = computed(() => PAGE_CONTENT[this.slug()]);
  readonly instructors = computed(() => INSTRUCTORS_BY_DISCIPLINE[this.slug()] ?? {});
  readonly hasInstructorSchedule = computed(() => Object.keys(this.instructors()).length > 0);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly contactUrl = computed(() => {
    const item = this.discipline();
    return item ? whatsappUrl(item.contact, item.name) : '/';
  });
  private readonly meta = inject(Meta);
  private revealObserver: IntersectionObserver | null = null;
  private revealFrame: number | null = null;

  constructor() {
    this.meta.updateTag({ name: 'description', content: 'Conocé las disciplinas y propuestas de entrenamiento de Miguel Badone Combat Team en Tandil.' });
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const targets = this.host.nativeElement.querySelectorAll<HTMLElement>(
      '.hero-copy > *, .hero-art, .stat-bar, .intro-layout > *, .schedule-section .section-heading-row, .schedule-section .schedule-subtitle, .time-card, .custom-schedule-note, .schedule-bottom, .trainer-layout > *, .location-layout > *, .closing-inner > *, .footer-inner > *',
    );
    targets.forEach((element, index) => {
      element.classList.add('detail-scroll-reveal');
      if (element.classList.contains('time-card')) element.style.setProperty('--reveal-order', String(index % 3));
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
