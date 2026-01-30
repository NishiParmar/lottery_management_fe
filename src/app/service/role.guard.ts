import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const expectedRole = route.data['expectedRole']; // Get required role
    const userRole = this.authService.getUserRole(); // Get logged-in user's role

    if (userRole === expectedRole) {
      return true;
    }

    // Redirect unauthorized users
    this.router.navigate(['/unauthorized']);
    return false;
  }
}
