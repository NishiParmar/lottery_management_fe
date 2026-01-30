import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { SiteRoutes } from '../common/site-route';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor( private router : Router) { }

  checkToken() {
    if (localStorage.getItem('access_token')){
      return true
    }
    return false
  }

  clearStorage(){
    localStorage.clear();
  }

  redirectLogin(){
    this.router.navigate([SiteRoutes.login]);
  }

  getToken(){
    return localStorage.getItem('access_token');
  }

  getUserRole(): string {
    return localStorage.getItem('userRole') || 'Guest'; // Default to 'Guest'
  }
}
