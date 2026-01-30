import { ChangeDetectorRef, Component, ElementRef, EventEmitter, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SwalComponent } from '@sweetalert2/ngx-sweetalert2';
import { Observable, Subject, takeUntil } from 'rxjs';
import { DataTablesResponse } from 'src/app/_fake/services/user-service';
import { BranchAdminTable } from 'src/app/common/table-header';
import { MatDialog } from '@angular/material/dialog';
import { Config } from 'datatables.net';
import { SweetAlertOptions } from 'sweetalert2';
import { CommonProvider } from 'src/app/service/common';
import { APIUrls } from 'src/app/common/end-point';
import { Actions, PageType, Permission } from 'src/app/common/constant';
import { Modal } from 'bootstrap';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from 'src/app/service/shared.service';
import { BranchService } from 'src/app/service/branch.service';
import { PermissionService } from 'src/app/service/permission.service';
import { LoaderService } from 'src/app/service/loader.service';

@Component({
  selector: 'app-manage-branch-admin',
  templateUrl: './manage-branch-admin.component.html',
  styleUrl: './manage-branch-admin.component.scss'
})
export class ManageBranchAdminComponent implements OnDestroy {
  @ViewChild('formModal', { static: false }) formModalElement!: ElementRef;
  @ViewChild('selectBranchSwal', { static: false }) warningSwal!: SwalComponent;
  swalOptions: SweetAlertOptions = { buttonsStyling: false };
  
  modalInstance!: Modal;
  // branchTable = BranchAdminTable;
  branchTable :any=[];
  isCollapsed1 = false;
  isCollapsed2 = true;
  pageType = PageType.BRANCHADMIN;
  hasError: boolean;
  branchForm: FormGroup;
  isLoading = false;
  datatableConfig: Config = {};
  apiURL = APIUrls
  isEdit = false;
  editdata: any = [];
  branchId = '';
  permissionList = Permission;
  private destroy$ = new Subject<void>();
  
  constructor(
    public dialog: MatDialog,
    private fb: FormBuilder,
    private commonProvider: CommonProvider,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private branchService: BranchService,
    private permissionService : PermissionService,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef,
    private loaderService: LoaderService
  ) {
    
  }
  
  data: any;
  
  LoadForm() {
    this.initForm();
    this.modalInstance.show();
  }
  
  ngOnInit(): void {
    this.initForm();
    this.branchTable = this.getBranchTableColumns();
    let branchAdminListRequested = false;
    
    this.branchService.getBranchValue
    .pipe(takeUntil(this.destroy$))
    .subscribe((branchData) => {
      this.ngZone.run(() => {
        console.log('branchService emitted:', branchData);
        if (branchData.isClicked && !branchAdminListRequested) {
          console.log('Header Menu Updated with Store:', branchData);
          this.branchId = branchData.branchId;
          branchAdminListRequested = true;
          this.getBranchAdminList();
          setTimeout(() => {
            branchAdminListRequested = false;
          }, 500);
        }
      });
    });
    
    this.sharedService.getDropdownValue
    .pipe(takeUntil(this.destroy$))
    .subscribe(response => {
      this.ngZone.run(() => {
        console.log('sharedService emitted:', response);
        if (response.branchId && !branchAdminListRequested) {
          this.branchId = response.branchId;
          branchAdminListRequested = true;
          this.getBranchAdminList();            
          setTimeout(() => {
            branchAdminListRequested = false;
          }, 500);
        }
        if(response.branchId== '')
          {
          this.data = [];
          this.cdr.detectChanges();
        }
      });
    });

  	  
    if (this.branchId == '') {
      setTimeout(() => {
        if (this.warningSwal) {
          this.warningSwal.fire();
        }
      });
      return;
    }
  }
  
  ngAfterViewInit() {
    this.modalInstance = new Modal(this.formModalElement.nativeElement);
  }
  
  getBranchTableColumns(): any[] {
    const columns =[...BranchAdminTable]
    if (this.permissionService.hasPermission(Permission.BRANCHADMINEDIT) 
      || this.permissionService.hasPermission(Permission.BRANCHADMINDELETE)
      || this.permissionService.hasPermission(Permission.BRANCHADMINREACTIVE)) {
      columns.push({ title: 'Actions', value: 'action' });
    }
    
    return columns;
  }
  
  
  
  getBranchAdminList() {
    this.loaderService.show();
    if(this.branchId != ''){
      this.commonProvider.GetMethod(this.apiURL.getBranchAdminList + this.branchId, null).then((response: any) => {
        console.log('response =>', response);
        if (response?.isSuccess && response?.data?.length > 0) {
          // this.data = response.data;
          this.data = [...response.data];
        } else {
          console.log('no branch admin exist')
          this.data = [];
        }
        this.cdr.detectChanges();
        this.loaderService.hide();
      }).catch((err: any) => {
        this.loaderService.hide();
        console.log('Error fetching branch admin:', err.error.message);
      });
    }
    else{
      this.loaderService.hide();
      this.data = [];
    }
  }
  
  initForm() {
    this.branchForm = this.fb.group({
      id: [],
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
    }, {
      validators: this.commonProvider.matchPasswords('password', 'confirmPassword')
    });
  }
  
  openModal() {
    this.modalInstance.show();
  }
  
  closeModal() {
    this.modalInstance.hide();
    this.isEdit = false;
  }
  
  updateBranchDetail(data: any) {
    this.loaderService.show();
    console.log('data =>', data);
    this.isEdit = true;
    this.editdata = data;
    console.log('this.editdata =>', this.editdata);
    this.branchForm.patchValue({
      firstName: this.editdata.firstName,
      lastName: this.editdata.lastName,
      contactNo: this.editdata.phoneNumber,
      email: this.editdata.email,
      id: this.editdata.id
    });
    this.openModal();
    this.loaderService.hide();
  }

  removeBranchAdmin(response: any) {
    console.log('data =>', response);
    this.loaderService.show();
    if(response.type == Actions.DELETE) {
      this.commonProvider.DeleteMethod(this.apiURL.deleteBranchAdmin ,'', response.data).then(async (response: any) => {
        if (response.isSuccess) {
          this.toastr.success('Branch Admin remove Successfully');
          this.getBranchAdminList();
        }
        this.loaderService.hide();
      }).catch((err: any) => {
        console.log('err =>', err);
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      })
    }

    if(response.type == Actions.REACTIVE) {
      this.commonProvider.PutMethod(this.apiURL.reactiveBranchAdmin , response.data).then(async (response: any) => {
        if (response.isSuccess) {
          this.toastr.success('Branch Admin Re-active Successfully');
          this.getBranchAdminList();
        }
        this.loaderService.hide();
      }).catch((err: any) => {
        console.log('err =>', err);
        this.loaderService.hide();
      })
    }
   
  }
  
  submit() {
    this.loaderService.show();
    console.log('this.branchAdminForm =>', this.branchForm);
    const formValue = this.branchForm.value;
    var formData = new FormData();
    if (this.isEdit) {
      formData.append("Id", formValue.id)
      formData.append("FirstName", formValue.firstName)
      formData.append("LastName", formValue.lastName)
      formData.append("PhoneNumber", formValue.contactNo)
      
      this.commonProvider.PutMethod(this.apiURL.updateBranchAdmin, formData).then(async (response: any) => {
        if (response.isSuccess) {
          this.toastr.success('Branch Admin Updated Successfully');
          this.getBranchAdminList();
          this.closeModal()
        }
        this.loaderService.hide();
      }).catch((err: any) => {
        this.loaderService.hide();
        console.log('err =>', err);
        this.toastr.error(err.error.message)
      })
    }
    else {
      formData.append("FirstName", formValue.firstName)
      formData.append("LastName", formValue.lastName)
      formData.append("Email", formValue.email)
      formData.append("PhoneNumber", formValue.contactNo)
      formData.append("Password", formValue.password)
  
      this.commonProvider.PostMethod(this.apiURL.addBranchAdmin, formData).then(async (response: any) => {
        if (response.isSuccess) {
          this.toastr.success('Branch Admin Added Successfully');
          this.getBranchAdminList();
          this.closeModal()
        }
        this.loaderService.hide();
      }).catch((err: any) => {
        console.log('err =>', err);
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      })
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

}