import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { PermissionService } from './permission.service';
import { SiteRoutes } from '../common/site-route';

@Injectable({
  providedIn: 'root'
})
export class PermissionGuard implements CanActivate {
  siteRoutes = SiteRoutes;
  constructor(private permissionService: PermissionService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    console.log('route =>',route);
    
    const requiredPermission = route.data['requiredPermission']; // Get required permission from route

    if (this.permissionService.hasPermission(requiredPermission)) {
      return true; // Allow access
    }

    // Redirect to unauthorized page or show an alert
    this.router.navigate([this.siteRoutes.dashboard]);
    return false;
  }
}
