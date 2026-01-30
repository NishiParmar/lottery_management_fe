import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFooterCell, MatFooterCellDef, MatFooterRow, MatFooterRowDef, MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { DataTableComponent } from './data-table/data-table.component';
import { SharedModule } from 'src/app/_metronic/shared/shared.module';
import {MatInputModule} from '@angular/material/input';

import {MatIconModule} from '@angular/material/icon';
import { SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { LayoutModule } from 'src/app/_metronic/layout';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HasPermissionPipe } from 'src/app/common/permission.pipe';
import { HasRolePipe } from 'src/app/common/role.pipe';
import { ReportTableComponent } from './report-table/report-table.component';
@NgModule({
  declarations: [
    DataTableComponent,
    ReportTableComponent
  ],
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatInputModule,
    MatIconModule,
    SharedModule,
    SweetAlert2Module.forChild(),
    LayoutModule,
    MatCheckboxModule,
    FormsModule,
    ReactiveFormsModule,
    MatFooterCell,
    MatFooterCellDef,
    MatFooterRow,
    MatFooterRowDef,
  ],
  exports:[
    DataTableComponent,
    ReportTableComponent,
    HasPermissionPipe,
    HasRolePipe
  ]
})
export class SharedControlModule { }
