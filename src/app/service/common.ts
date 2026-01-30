// import { NgxSpinnerService } from "ngx-spinner";
import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { AuthService } from "./auth.service";
import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";
import { FormGroup, ValidationErrors } from "@angular/forms";
import { LoaderService } from "./loader.service";
@Injectable({
    providedIn: "root",
})
export class CommonProvider  {

    constructor(
        public http: HttpClient,
        private authService : AuthService,
         private loaderService: LoaderService
    ) { }

    // GET METHOD
    GetMethod(url: string, param?: any) {
        const httpHeader = new HttpHeaders({
            Authorization: localStorage.getItem("access_token") ?"bearer " + localStorage.getItem("access_token") : '',
        });
        const params = new HttpParams({ fromObject: param });

        return this.http.get(environment.apiUrl  + url, {
            headers: httpHeader,
            params: params,
        }).toPromise()
            .then((response: any) => {
                return response
            })
            .catch((error: any) => {
                this.loaderService.hide();
               console.log('error =>',error);
               
                if (error.status === 401 || error.status === 403) {
                    this.authService.clearStorage();
                    this.authService.redirectLogin();

                }
                console.log("error caught in component", error);
                // return Promise.reject(error);
                return error;
            });
    }

    //POST METHOD
    PostMethod(url:any,data:any) {
        // this.spinner.show();
        const httpHeader = new HttpHeaders({
            Authorization: localStorage.getItem("access_token") ?"bearer " + localStorage.getItem("access_token") : '',
        });
        return new Promise(async (resolve, reject) => {
            return this.http
                .post(environment.apiUrl  +  url, data, { headers : httpHeader })
                .subscribe(
                    (data) => {
                        this.loaderService.hide();
                        resolve(data);
                      
                    },
                    (error) => {
                        console.log('error =>',error);
                        this.loaderService.hide();     
                        if ((error.status == 401 || error.status == 403) && url !== '/auth/resetpassword') {
                            this.loaderService.hide();    
                            this.authService.clearStorage();
                            this.authService.redirectLogin();
                        }
                        reject(error);
                    }
                );
        });
    }

    // PUT METHOD
    PutMethod(url:any,data?:any) {
        // this.spinner.show();
        const httpHeader = new HttpHeaders({
            Authorization: localStorage.getItem("access_token") ?"bearer " + localStorage.getItem("access_token") : '',
        });
        return new Promise(async (resolve, reject) => {
            return this.http
                .put(environment.apiUrl  +  url, data, { headers : httpHeader })
                .subscribe(
                    (data) => {
                      
                        resolve(data);
                      
                    },
                    (error) => {
                     console.log('error =>',error);
                     
                        if (error.status === 401 || error.status === 403) {
                            this.loaderService.hide();
                            this.authService.clearStorage();
                            this.authService.redirectLogin();
                        }
                        reject(error);
                    }
                );
        });
    }

    // DELETE METHOD
    DeleteMethod(url: string, param?: any,data?:any) {
        const httpHeader = new HttpHeaders({
            Authorization: localStorage.getItem("access_token") ?"bearer " + localStorage.getItem("access_token") : '',
        });
        const params = new HttpParams({ fromObject: param });
        return this.http.delete(environment.apiUrl  +  url, {
            headers: httpHeader,
            params: params,
            body: data,
        }).toPromise()
            .then((response: any) => {
                return response
            })
            .catch((error: any) => {
                this.loaderService.hide();
                if (error.status === 401 || error.status === 403) {
                    // this.loaderService.hide();
                    this.authService.clearStorage();
                    this.authService.redirectLogin();
                }
                console.log("error caught in component", error);
                // return Promise.reject(error);
                return error;
            });
    }

   PostBlobMethod(url: any, data: any): Promise<any> {
  const httpHeader = new HttpHeaders({
    Authorization: localStorage.getItem("access_token")
      ? "bearer " + localStorage.getItem("access_token")
      : "",
  });

  return new Promise((resolve, reject) => {
    this.loaderService.hide();
    this.http
        .post(environment.apiUrl + url, data, {
            headers: httpHeader,
            responseType: 'blob' as 'json',  // Correct the response type here
            observe: 'response'  // We want to observe the full response
        })
        .subscribe(
            (response: any) => {
            // Assuming the response contains the blob as response.body
            const blob = response.body;

            if (blob) {
                resolve(blob);
            } else {
                reject('No blob data in response');
            }
            },
            (error) => {
            console.error('error =>', error);

            if ((error.status === 401 || error.status === 403) && url !== '/auth/resetpassword') {
                this.loaderService.hide();
                this.authService.clearStorage();
                this.authService.redirectLogin();
            }

            reject(error);
            }
        );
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
}



 