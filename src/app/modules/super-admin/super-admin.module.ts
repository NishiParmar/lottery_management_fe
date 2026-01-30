import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SuperAdminRoutingModule } from './super-admin-routing.module';
import { SharedModule } from 'src/app/_metronic/shared/shared.module';
import { NgbCollapseModule, NgbDropdownModule, NgbNavModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { SharedControlModule } from '../shared-control/shared-control.module';
import { ManageUsersComponent } from './manage-users/manage-users.component';
import { ManageStoreComponent } from './manage-store/manage-store.component';
import { ManageStoreAdminComponent } from './manage-store-admin/manage-store-admin.component';
import { ManageBranchAdminComponent } from './manage-branch-admin/manage-branch-admin.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { LayoutModule } from 'src/app/_metronic/layout';
import { ManageBranchComponent } from './manage-branch/manage-branch.component';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatCardModule} from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatMomentDateModule } from '@angular/material-moment-adapter';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@NgModule({
  declarations: [
    ManageUsersComponent,
    ManageStoreComponent,
    ManageStoreAdminComponent,
    ManageBranchAdminComponent,
    ManageBranchComponent
    ],
  imports: [
    CommonModule,
    SuperAdminRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    NgbNavModule,
    NgbDropdownModule,
    NgbCollapseModule,
    NgbTooltipModule,
    SweetAlert2Module.forChild(),
    SharedControlModule,
    NgSelectModule,
    LayoutModule,
    MatCheckboxModule,
    MatCardModule,
    MatDatepickerModule,
    MatMomentDateModule,
    MatFormFieldModule,
    MatInputModule
  ]
})
export class SuperAdminModule { }
