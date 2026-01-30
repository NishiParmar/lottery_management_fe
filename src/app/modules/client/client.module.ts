import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClientRoutingModule } from './client-routing.module';
import { SharedModule } from 'src/app/_metronic/shared/shared.module';
import { NgbCollapseModule, NgbDropdownModule, NgbNavModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { SharedControlModule } from '../shared-control/shared-control.module';
import { MatButtonModule } from '@angular/material/button';
import {MatDialogModule} from '@angular/material/dialog';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { GamesComponent } from './games/games.component';
import { ActivePacksComponent } from './active-packs/active-packs.component';
import {MatIconModule} from '@angular/material/icon';
import { ZXingScannerModule } from '@zxing/ngx-scanner';
import { BankDepositComponent } from './bank-deposit/bank-deposit.component';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { WebcamModule } from 'ngx-webcam';
import { InventoryComponent } from './inventory/inventory.component';
import { CloseOutComponent } from './close-out/close-out.component';
import { ReturnTicketComponent } from './return-ticket/return-ticket.component';
import { ReportsComponent } from './reports/reports.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatMomentDateModule } from '@angular/material-moment-adapter';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@NgModule({
  declarations: [
    GamesComponent,
    ActivePacksComponent,
    BankDepositComponent,
    ChangePasswordComponent,
    InventoryComponent,
    CloseOutComponent,
    ReturnTicketComponent,
    ReportsComponent
  ],
  imports: [
    CommonModule,
    ClientRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    NgbNavModule,
    NgbDropdownModule,
    NgbCollapseModule,
    NgbTooltipModule,
    SweetAlert2Module.forChild(),
    SharedControlModule,
    MatButtonModule, 
    MatDialogModule,
    MatIconModule,
    ZXingScannerModule,
    WebcamModule,
    MatDatepickerModule,
    MatMomentDateModule,
    MatFormFieldModule,
    MatInputModule
  ]
})
export class ClientModule { }
