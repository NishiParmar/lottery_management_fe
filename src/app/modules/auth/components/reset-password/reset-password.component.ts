import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CountdownComponent, CountdownConfig, CountdownEvent } from 'ngx-countdown';
import { ToastrService } from 'ngx-toastr';
import { Observable, Subscription } from 'rxjs';
import { APIUrls } from 'src/app/common/end-point';
import { SiteRoutes } from 'src/app/common/site-route';
import { CommonProvider } from 'src/app/service/common';
import { LoaderService } from 'src/app/service/loader.service';

@Component({
  selector: 'app-reset-password',
  // standalone: true,
  // imports: [],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss'
})
export class ResetPasswordComponent implements OnInit, OnDestroy {
  resetPasswordForm: FormGroup;
  hasError: boolean;
  returnUrl: string;
  isLoading$: Observable<boolean>;
  siteRoutes = SiteRoutes;
  apiURL = APIUrls;
  @ViewChild('countdown', { static: false }) countdown!: CountdownComponent;
  isResendDisabled: boolean = true;
  
  // private fields
  private unsubscribe: Subscription[] = [];
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private commonProvider: CommonProvider,
    private toastr: ToastrService,
    private loaderService: LoaderService
  ) { }
  
  countDownConfig: CountdownConfig = {
    leftTime: 120,
    format: 'mm:ss',
  };
  
  onTimerEvent(event: CountdownEvent) {
    if (event.action === 'done') {
      this.isResendDisabled = false;
    }
  }
  
  resendOTP() {
    // this.loaderService.show();
    this.isResendDisabled = true;
    this.countdown.restart();
    let obj = {
      email: localStorage.getItem('forgotPasswordEmail'),
    }
    this.commonProvider.PostMethod(this.apiURL.forgotPassword, obj).then(async (response: any) => {
      // this.loaderService.hide();
      this.toastr.success('Mail send successfully.')
    }).catch((err: any) => {
      // this.loaderService.hide();
      this.toastr.error(err.error.message)
    })
  }
  
  ngOnInit(): void {
    const email = localStorage.getItem('forgotPasswordEmail');
    if (!email) {
      this.router.navigate([this.siteRoutes.login]); // Redirect to login if email is not set
    } else {
      this.initForm();
    }
    
  }
  
  initForm() {
    this.resetPasswordForm = this.fb.group({
      code: [
        '',
        Validators.compose([
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(320),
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
        return null;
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
    // this.loaderService.show();
    this.hasError = false;
    let obj = {
      email: localStorage.getItem('forgotPasswordEmail'),
      code: this.resetPasswordForm.value.code,
      newPassword: this.resetPasswordForm.value.password,
    }
    this.commonProvider.PostMethod(this.apiURL.resetPassword, obj).then(async (response: any) => {
      // this.loaderService.hide();
      if (response && Object.keys(response).length === 0) { 
        this.router.navigate([this.siteRoutes.login]);
        this.toastr.success('Password has been updated successfully.')
        localStorage.clear();
      }
      else{
        console.log('fsd')
      }
    }).catch((err: any) => {
        // this.loaderService.hide();
      this.toastr.error(err.error.message)
    // })
    // .finally(() => {
    //   this.loaderService.hide();
    });
  }
  
  ngOnDestroy() {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
  }
}
