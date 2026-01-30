import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription, Observable } from 'rxjs';
import { first } from 'rxjs/operators';
import { UserModel } from '../../models/user.model';
import { ActivatedRoute, Router } from '@angular/router';
import { SiteRoutes } from 'src/app/common/site-route';
import { CommonProvider } from 'src/app/service/common';
import { APIUrls } from 'src/app/common/end-point';
import { environment } from 'src/environments/environment';
import { ToastrService } from 'ngx-toastr';
import { PermissionService } from 'src/app/service/permission.service';
import { LoaderService } from 'src/app/service/loader.service';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit, OnDestroy {
  // KeenThemes mock, change it to:
  defaultAuth: any = {
    email: 'admin@demo.com',
    password: 'demo',
  };
  loginForm: FormGroup;
  hasError: boolean;
  returnUrl: string;
  isLoading$: Observable<boolean>;
  siteRoutes = SiteRoutes;
  apiURL = APIUrls
  // private fields
  isShowPassword=false;
  private unsubscribe: Subscription[] = []; // Read more: => https://brianflove.com/2016/12/11/anguar-2-unsubscribe-observables/

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private commonProvider : CommonProvider,
    private toastr: ToastrService,
    private permissionService : PermissionService,
    private loaderService: LoaderService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm() {
    this.loginForm = this.fb.group({
      email: [
       '',
        Validators.compose([
          Validators.required,
          Validators.email,
      ])
      ],
      password: [
        '',
        Validators.compose([
          Validators.required,
          Validators.minLength(8),
        ]),
      ],
      rememberMe:[false]
    });
  }

  submit() {
    this.hasError = false;
    this.loaderService.show();
    let obj ={
      email : this.loginForm.value.email,
      password: this.loginForm.value.password,
      // rememberMe : this.loginForm.value.rememberMe
    }
    this.commonProvider.PostMethod(this.apiURL.login , obj).then(async (response: any) => {
      if(response.data){
        localStorage.setItem('access_token',response.data.accessToken);
        localStorage.setItem('details',JSON.stringify(response.data));
        localStorage.setItem('permission',JSON.stringify(response.data.permissions));
        localStorage.setItem('role',response.data.role);

        this.permissionService.setPermissions(response.data.permissions);
        this.permissionService.setRole(response.data.role);
        this.loaderService.hide();
        if(response.data.defaultPasswordSet){
          this.router.navigate([this.siteRoutes.changePassword]);
        }else{
          this.router.navigate([this.siteRoutes.employee]);
        }
      }else{
        this.loaderService.hide();
      }
    }).catch((err: any) => {
      this.loaderService.hide();
      this.toastr.error(err.error.message)
    }) .finally(() => {
      this.loaderService.hide();
    });
   
  }

  ngOnDestroy() {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
  }
}
