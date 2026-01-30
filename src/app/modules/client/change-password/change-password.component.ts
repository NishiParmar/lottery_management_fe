import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Observable, Subscription } from 'rxjs';
import { APIUrls } from 'src/app/common/end-point';
import { SiteRoutes } from 'src/app/common/site-route';
import { CommonProvider } from 'src/app/service/common';
import { LoaderService } from 'src/app/service/loader.service';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss'
})
export class ChangePasswordComponent {
  changePasswordForm: FormGroup;
  hasError: boolean;
  returnUrl: string;
  isLoading$: Observable<boolean>;
  siteRoutes = SiteRoutes;
  apiURL = APIUrls
  private unsubscribe: Subscription[] = [];
  
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private commonProvider: CommonProvider,
    private toastr: ToastrService,
    private loaderService: LoaderService
  ) { }

  ngOnInit(): void {
    this.initForm();
  }

  initForm() {
    this.changePasswordForm = this.fb.group({
      old_password: [
        '',
        Validators.compose([
          Validators.required,
        ]),
      ],
      password: [
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
        ]),
      ],
      confirmPassword: [
        '',
        Validators.compose([
          Validators.required,
        ]),
      ],
    }, {
      validators: this.matchPasswords('password', 'confirmPassword')
    });
  }

  matchPasswords(passwordKey: string, confirmPasswordKey: string) {
    return (formGroup: FormGroup): ValidationErrors | null => {
      const passwordControl = formGroup.get(passwordKey);
      const confirmPasswordControl = formGroup.get(confirmPasswordKey);
      if (!passwordControl || !confirmPasswordControl) {
        return null;
      }

      if (confirmPasswordControl.errors && !confirmPasswordControl.errors['passwordMismatch']) {
        return null; // Return if another validation error exists
      }

      if (passwordControl.value !== confirmPasswordControl.value) {
        confirmPasswordControl.setErrors({ passwordMismatch: true });
      } else {
        confirmPasswordControl.setErrors(null);
      }
      return null;
    };
  }

  submit() {
    this.loaderService.show();
    this.hasError = false;
    let obj = {
      currentPassword: this.changePasswordForm.value.old_password,
      newPassword: this.changePasswordForm.value.password,
    }
    this.commonProvider.PostMethod(this.apiURL.changePassword, obj).then(async (response: any) => {
      console.log('response => ', response)
      if (response.data) {
        localStorage.clear();
        this.toastr.success('Password change successfully')
        this.router.navigate([this.siteRoutes.login]); // Redirect to login
      }
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      this.toastr.error(err.error.message)
    })
  }

  ngOnDestroy() {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
  }
}
