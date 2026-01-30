import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Observable, Subscription } from 'rxjs';
import { APIUrls } from 'src/app/common/end-point';
import { CommonProvider } from 'src/app/service/common';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from 'src/app/service/loader.service';
import { SiteRoutes } from 'src/app/common/site-route';

enum ErrorStates {
  NotSubmitted,
  HasError,
  NoError,
}

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
})
export class ForgotPasswordComponent implements OnInit {
  forgotPasswordForm: FormGroup;
  errorState: ErrorStates = ErrorStates.NotSubmitted;
  errorStates = ErrorStates;
  isLoading$: Observable<boolean>;
  apiURL = APIUrls
  siteRoutes = SiteRoutes;

  // private fields
  private unsubscribe: Subscription[] = [];
  constructor(
    private fb: FormBuilder,
    private commonProvider: CommonProvider,
    private router: Router,
    private toastr: ToastrService,
    private loaderService: LoaderService
  ) { }

  ngOnInit(): void {
    this.initForm();
  }

  // convenience getter for easy access to form fields
  get f() {
    return this.forgotPasswordForm.controls;
  }

  initForm() {
    this.forgotPasswordForm = this.fb.group({
      email: [,
        Validators.compose([
          Validators.required,
          Validators.email,
          Validators.minLength(3),
          Validators.maxLength(320),
        ]),
      ],
    });
  }

  submit() {
    this.loaderService.show();
    console.log('submitted')
    let obj = {
      email: this.forgotPasswordForm.value.email,
    }
    console.log(obj, 'obj')
    this.commonProvider.PostMethod(this.apiURL.forgotPassword, obj).then(async (response: any) => {
      if (response && Object.keys(response).length === 0) { 
        localStorage.setItem('forgotPasswordEmail', obj.email);
        this.router.navigate([this.siteRoutes.resetPassword]); // Redirect to reset password page
        this.toastr.success('OTP has been sent successfully. Please check your email for the verification code.')
      }
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      this.toastr.error(err.error.message)
      localStorage.clear();
    })
  }
}
