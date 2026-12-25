import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'percentOf',
  standalone: false,
})
export class PercentOfPipe implements PipeTransform {
  transform(value: number, max: number): number {
    if (max <= 0) {
      return 0;
    }
    return Math.min(Math.round((value / max) * 100), 100);
  }
}
