import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-summary-card',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './summary-card.component.html',
  styleUrl: './summary-card.component.css',
})
export class SummaryCardComponent {
  @Input() title: string = '';
  @Input() amount: number = 0;
  @Input() color: 'green' | 'red' | 'blue' = 'blue';
}
