import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { inject } from '@angular/core';
import { MUAY_THAI } from '../../core/disciplines.data';
import { whatsappUrl } from '../../core/contact.util';

@Component({
  standalone: true,
  selector: 'app-muay-thai-page',
  templateUrl: './muay-thai.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MuayThaiPage {
  readonly discipline = MUAY_THAI;
  readonly contactUrl = whatsappUrl(this.discipline.contact, this.discipline.name);
  private readonly meta = inject(Meta);

  constructor() {
    this.meta.updateTag({
      name: 'description',
      content: 'Muay Thai en Tandil con Thai Kombat y Miguel Badone. Consultá los horarios de diciembre y contactá al instructor.',
    });
  }

  scrollToSchedule(event: Event): void {
    event.preventDefault();
    document.getElementById('horarios')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

}
