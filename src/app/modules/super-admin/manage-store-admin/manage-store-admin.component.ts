import { ChangeDetectorRef, Component, ElementRef, EventEmitter, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SwalComponent } from '@sweetalert2/ngx-sweetalert2';
import { Observable, Subject, takeUntil } from 'rxjs';
import { DataTablesResponse } from 'src/app/_fake/services/user-service';
import { MatDialog } from '@angular/material/dialog';
import { Config } from 'datatables.net';
import { CommonProvider } from 'src/app/service/common';
import { APIUrls } from 'src/app/common/end-point';
import { Actions, PageType, Permission } from 'src/app/common/constant';
import { Modal } from 'bootstrap';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from 'src/app/service/shared.service';
import { PermissionService } from 'src/app/service/permission.service';
import { StoreService } from 'src/app/service/store.service';
import { StoreAdminTable } from 'src/app/common/table-header';
import { LoaderService } from 'src/app/service/loader.service';

@Component({
  selector: 'app-manage-store-admin',
  templateUrl: './manage-store-admin.component.html',
  styleUrl: './manage-store-admin.component.scss'
})
export class ManageStoreAdminComponent  implements OnInit , OnDestroy {
  @ViewChild('formModal', { static: false }) formModalElement!: ElementRef;
  modalInstance!: Modal;
  storeTable :any=[];
  isCollapsed1 = false;
  isCollapsed2 = true;
  pageType = PageType.STOREADMIN;
  hasError: boolean;
  storeForm: FormGroup;
  isLoading = false;
  datatableConfig: Config = {};
  apiURL = APIUrls
  isEdit = false;
  editdata: any = [];
  storeId = '';
  branchId='';
  permissionList = Permission;
  private destroy$ = new Subject<void>();
  constructor(
    public dialog: MatDialog,
    private fb: FormBuilder,
    private commonProvider: CommonProvider,
    private toastr: ToastrService,
    private sharedService : SharedService,
    private storeService : StoreService,
    private permissionService : PermissionService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    private loaderService: LoaderService
  ) { 

  }

  data: any;
  states$: Observable<DataTablesResponse>;
  stores$: Observable<DataTablesResponse>;
  
  openModal() {
    this.modalInstance.show();
  }
  
  closeModal() {
    this.modalInstance.hide();
    this.isEdit = false;
  }
  
  LoadForm() {
    this.initForm();
    this.modalInstance.show();
  }
  
  ngAfterViewInit() {
    this.modalInstance = new Modal(this.formModalElement.nativeElement);
  }
  
  getStoreTableColumns(): any[] {
     const columns =[...StoreAdminTable]
    if (this.permissionService.hasPermission(Permission.STOREADMINEDIT)
       || this.permissionService.hasPermission(Permission.STOREADMINDELETE)
      || this.permissionService.hasPermission(Permission.STOREADMINREACTIVE)) {
      columns.push({ title: 'Actions', value: 'action' });
    }
    
    return columns;
  }

  ngOnInit(): void {
    this.initForm();
    this.storeTable = this.getStoreTableColumns();    
    let storeAdminListRequested = false;
    
    this.storeService.getStoreValue
      .pipe(takeUntil(this.destroy$))
      .subscribe((storeData) => {
        this.ngZone.run(() => {
          console.log('storeService emitted:', storeData);
          if (storeData.isClicked && !storeAdminListRequested) {
            console.log('Header Menu Updated with Store:', storeData);
            this.storeId = storeData.storeId;
            storeAdminListRequested = true;
            this.getStoreAdminList();            
            setTimeout(() => {
              storeAdminListRequested = false;
            }, 500);
          }
        });
      });
  
    this.sharedService.getDropdownValue
      .pipe(takeUntil(this.destroy$))
      .subscribe(response => {
        this.ngZone.run(() => {
          console.log('sharedService emitted:', response);
          // if (response.storeId && !storeAdminListRequested) {
          if (response.storeId && !storeAdminListRequested && this.storeId != response.storeId) {
            this.storeId = response.storeId;
            storeAdminListRequested = true;
            this.getStoreAdminList();            
            setTimeout(() => {
              storeAdminListRequested = false;
            }, 500);
          }
        });
      });
  }
  

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getStoreAdminList() {
    this.loaderService.show();
    this.data = [];
    
    this.commonProvider.GetMethod(this.apiURL.getStoreAdminList + this.storeId, null)
      .then((response: any) => {
        this.ngZone.run(() => {
          console.log('Response data:', response);
          if (response?.isSuccess) {     
            this.loaderService.hide();      
            this.data = [...response.data];
            console.log('Data updated:', this.data);
            this.cdr.detectChanges();
          }
          else{
            this.loaderService.hide();
          }
        });
      })
      .catch((err: any) => {
        this.loaderService.hide();
        console.error('Error fetching stores:', err.error.message);
      });
  }
  
  initForm() {
    this.storeForm = this.fb.group({
      id:[],
      firstName: [,
        Validators.compose([
          Validators.required,
        ]),
      ],
      lastName: [,
        Validators.compose([
          Validators.required,
        ]),
      ],
      email: [,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/),
        ]),
      ],
      contactNo: [,
        Validators.compose([
          Validators.required,
          Validators.pattern('^[0-9]{9,13}$'),
        ]),
      ],
      password: [,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
        ]),
      ],
      confirmPassword: [,
        Validators.compose([
          Validators.required,
        ]),
      ],
    },{
      validators: this.commonProvider.matchPasswords('password', 'confirmPassword')
    });
  }
  
  updateStoreDetail(data: any) {
    this.loaderService.show();
    console.log('data =>', data);
    this.isEdit = true;
    this.editdata = data;
    console.log('this.editdata =>', this.editdata);
    this.storeForm.patchValue({
      firstName: this.editdata.firstName,
      lastName: this.editdata.lastName,
      contactNo: this.editdata.phoneNumber,
      email: this.editdata.email,
      id:this.editdata.id
    });
    // this.modalInstance = new Modal(this.formModalElement.nativeElement);
    // this.modalInstance.show();
    this.loaderService.hide();
    this.openModal();
  }
  
  

  removeStoreAdmin(response: any) {
    this.loaderService.show();
    console.log('data =>', response);
    if(response.type == Actions.DELETE){
      this.commonProvider.DeleteMethod(this.apiURL.deleteStoreAdmin ,'', response.data).then(async (response: any) => {
        if(response.isSuccess){
          this.loaderService.hide();
          this.toastr.success('Store Admin remove Successfully');
          this.getStoreAdminList();
        }else{
          this.loaderService.hide();
          this.toastr.error(response.message)
        }
      }).catch((err: any) => {
        this.loaderService.hide();
        console.log('err =>',err);
        this.toastr.error(err.error.message)
      })
    }

    if(response.type == Actions.REACTIVE){
      this.commonProvider.PutMethod(this.apiURL.reactiveStoreAdmin , response.data).then(async (response: any) => {
        if(response.isSuccess){
          this.loaderService.hide();
          this.toastr.success('Store Admin reactive Successfully');
          this.getStoreAdminList();
        }else{
          this.loaderService.hide();
          this.toastr.error(response.message)
        }
      }).catch((err: any) => {
        console.log('err =>',err);
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      })
    }   
  }
  
  submit(){
    this.loaderService.show();
    console.log('this.storeForm =>',this.storeForm);
    const formValue = this.storeForm.value ;
    var formData = new FormData();
    if(this.isEdit){
      formData.append("Id" , formValue.id)
      formData.append("FirstName" , formValue.firstName)
      formData.append("LastName" , formValue.lastName)
      formData.append("PhoneNumber", formValue.contactNo)
      
      this.commonProvider.PutMethod(this.apiURL.updateStoreAdmin , formData).then(async (response: any) => {
        if(response.isSuccess){
          this.loaderService.hide();
          this.closeModal();  
          this.toastr.success('Store Admin update Successfully');
          this.getStoreAdminList();
          this.isEdit = false;
        }
        else{
          this.loaderService.hide();
        }
      }).catch((err: any) => {
        console.log('err =>',err);
        this.loaderService.hide(); 
        this.toastr.error(err.error.message)
      })
    }else{
      formData.append("FirstName" , formValue.firstName)
      formData.append("LastName" , formValue.lastName)
      formData.append("Email" , formValue.email)
      formData.append("PhoneNumber", formValue.contactNo)
      formData.append("Password" , formValue.password)
      
      this.commonProvider.PostMethod(this.apiURL.addStoreAdmin , formData).then(async (response: any) => {
        if(response.isSuccess){
          this.loaderService.hide();
          this.closeModal();  
          this.toastr.success('Store Admin Added Successfully');
          this.getStoreAdminList();
        }
        else{
          this.loaderService.hide();
        }
      }).catch((err: any) => {
        console.log('err =>',err);
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      })
    }
  }
  
}
