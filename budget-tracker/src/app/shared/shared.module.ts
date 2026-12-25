import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from './navbar/navbar.component';
import { SummaryCardComponent } from './summary-card/summary-card.component';
import { ProgressBarComponent } from './progress-bar/progress-bar.component';
import { PercentOfPipe } from './percent-of.pipe';
import { ChartComponent } from './chart/chart.component';

@NgModule({
  declarations: [
    NavbarComponent,
    SummaryCardComponent,
    ProgressBarComponent,
    PercentOfPipe,
    ChartComponent,
  ],
  imports: [CommonModule, RouterModule],
  exports: [
    NavbarComponent,
    SummaryCardComponent,
    ProgressBarComponent,
    PercentOfPipe,
    ChartComponent,
  ],
})
export class SharedModule {}
