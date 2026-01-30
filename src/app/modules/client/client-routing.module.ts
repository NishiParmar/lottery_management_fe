import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GamesComponent } from './games/games.component';
import { ActivePacksComponent } from './active-packs/active-packs.component';
import { BankDepositComponent } from './bank-deposit/bank-deposit.component';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { InventoryComponent } from './inventory/inventory.component';
import { CloseOutComponent } from './close-out/close-out.component';
import { ReturnTicketComponent } from './return-ticket/return-ticket.component';
import { ReportsComponent } from './reports/reports.component';

const routes: Routes = [
  {
    path: 'games/list',
    component: GamesComponent,
  },
  {
    path: 'active-pack/list',
    component: ActivePacksComponent,
  },
  {
    path: 'bank-deposit/list',
    component: BankDepositComponent,
  },
  {
    path: 'change-password',
    component: ChangePasswordComponent,
  },
  {
    path: 'inventory/list',
    component: InventoryComponent,
  },
  {
    path: 'close-out/list',
    component: CloseOutComponent,
  },
  {
    path: 'return-ticket/list',
    component: ReturnTicketComponent,
  },

  {
    path: 'reports',
    component: ReportsComponent,
  },];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ClientRoutingModule { }
