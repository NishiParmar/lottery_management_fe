import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { SiteRoutes } from '../common/site-route';

@Injectable({ providedIn: 'root' })
export class AuthGuard  {
    siteRoutes = SiteRoutes;
  constructor( private router: Router,) {}


  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const currentUser =localStorage.getItem('access_token');
    if (currentUser) {
      // logged in so return true
      return true;
    }

    // not logged in so redirect to login page with the return url
    this.router.navigate([this.siteRoutes.login]);
    return false;
  }
}
