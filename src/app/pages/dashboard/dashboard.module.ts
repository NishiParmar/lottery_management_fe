import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardComponent } from './dashboard.component';
import { ModalsModule } from '../../_metronic/partials';
import { CardLargeComponent } from "./card-large/card-large.component";
import { NgxChartsModule } from '@swimlane/ngx-charts';
@NgModule({
  declarations: [DashboardComponent],
  imports: [
    CommonModule,
    RouterModule.forChild([
        {
            path: '',
            component: DashboardComponent,
        },
    ]),
    ModalsModule,
    CardLargeComponent,
    NgxChartsModule
],
})
export class DashboardModule {}
