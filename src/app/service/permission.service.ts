import { Injectable } from "@angular/core";

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private userPermissions: string[] = [];
  private userRole: string;

  setPermissions(permissions: string[]) {
    this.userPermissions = permissions;
  }

  hasPermission(permissionKey: string): boolean {
    const permission =  this.userPermissions &&  this.userPermissions.length > 0 ? this.userPermissions : JSON.parse(localStorage.getItem('permission') || '')
   return permission.includes(permissionKey);
  }

  setRole(role: string) {
    this.userRole = role;
  }

  hasRole(roleKey: string): boolean {
    const roles =  this.userRole  ? this.userRole : localStorage.getItem('role') || ''
    return roles == (roleKey);
  }
}
