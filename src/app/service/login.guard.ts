// login.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { SiteRoutes } from '../common/site-route';

@Injectable({ providedIn: 'root' })
export class LoginGuard implements CanActivate {
    siteRoutes = SiteRoutes;
  constructor(private router: Router) {}

  canActivate(): boolean {
    const token = localStorage.getItem('access_token');
    if (token) {
      this.router.navigate([this.siteRoutes.dashboard]); // Already logged in
      return false;
    }
    return true; // Not logged in, allow access to login page
  }
}
