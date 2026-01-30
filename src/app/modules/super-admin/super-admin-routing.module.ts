import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ManageStoreComponent } from './manage-store/manage-store.component';
import { ManageUsersComponent } from './manage-users/manage-users.component';
import { ManageStoreAdminComponent } from './manage-store-admin/manage-store-admin.component';
import { ManageBranchAdminComponent } from './manage-branch-admin/manage-branch-admin.component';
import { ManageBranchComponent } from './manage-branch/manage-branch.component';
import { PermissionGuard } from 'src/app/service/permission.guard';
import { Permission } from 'src/app/common/constant';

const routes: Routes = [
  {
    path: 'employee/list',
    canActivate: [PermissionGuard],
    data: { requiredPermission: Permission.EMPLOYEE},
    component: ManageUsersComponent,
  },
   
  {
    path:'store/list',
    canActivate: [PermissionGuard],
    data: { requiredPermission: Permission.STORE},
    component:ManageStoreComponent
  },
  {
    path:'store-admin/list',
    canActivate: [PermissionGuard],
    data: { requiredPermission: Permission.STOREADMIN},
    component:ManageStoreAdminComponent
  },
  {
    path:'branch-admin/list',
    canActivate: [PermissionGuard],
    data: { requiredPermission: Permission.BRANCHADMIN},
    component: ManageBranchAdminComponent
  },
  {
    path:'branch/list',
    canActivate: [PermissionGuard],
    data: { requiredPermission: Permission.BRANCH},
    component: ManageBranchComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SuperAdminRoutingModule {}
