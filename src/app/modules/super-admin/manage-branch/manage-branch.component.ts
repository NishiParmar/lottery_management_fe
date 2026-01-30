import { ChangeDetectorRef, Component, ElementRef, EventEmitter, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Config } from 'datatables.net';
import { CommonProvider } from 'src/app/service/common';
import { APIUrls } from 'src/app/common/end-point';
import { Actions, PageType, Permission } from 'src/app/common/constant';
import { Modal } from 'bootstrap';
import { StateList } from 'src/app/common/state';
import { ToastrService } from 'ngx-toastr';
import { PermissionService } from 'src/app/service/permission.service';
import { SharedService } from 'src/app/service/shared.service';
import { SwalComponent } from '@sweetalert2/ngx-sweetalert2';
import { SweetAlertOptions } from 'sweetalert2';
import { BranchTable } from 'src/app/common/table-header';
import { LoaderService } from 'src/app/service/loader.service';
import { Subject, takeUntil } from 'rxjs';
import * as moment from 'moment';
@Component({
  selector: 'app-manage-branch',
  templateUrl: './manage-branch.component.html',
  styleUrl: './manage-branch.component.scss'
})
export class ManageBranchComponent implements OnDestroy {
@ViewChild('formModal', { static: false }) formModalElement!: ElementRef;
  modalInstance!: Modal;
  branchTable :any=[];
  isCollapsed1 = false;
  isCollapsed2 = true;
  pageType = PageType.BRANCH;
  hasError: boolean;
  branchForm: FormGroup;
  isLoading = false;
  datatableConfig: Config = {};
  apiURL = APIUrls
  isEdit = false;
  editdata: any = [];
  stateList = StateList;
  branchAdminList: any = [];
  storeList:any=[];
  storeId = '';
  minDate: string = '';
  @ViewChild('selectStoreSwal', { static: false }) deleteSwal!: SwalComponent;
  swalOptions: SweetAlertOptions = { buttonsStyling: false };

  private ScanOrderMap: Record<string, string> = {
    'Ascending': '0',
    'Descending': '1'
  };

  permissionList = Permission;
  private destroy$ = new Subject<void>();
  constructor(
    public dialog: MatDialog,
    private fb: FormBuilder,
    private commonProvider: CommonProvider,
    private toastr: ToastrService,
    private permissionService : PermissionService,
    private sharedService : SharedService,
    private cdr: ChangeDetectorRef,
    private loaderService: LoaderService
  ) {
    this.sharedService.getDropdownValue
    .pipe(takeUntil(this.destroy$))
    .subscribe(response =>  {
      console.log('response =>',response);
      if(this.storeId != response.storeId){
        this.storeId = response.storeId
        console.log(this.storeId, 'this')
        this.getBranchList();
      }
    })
    this.getBranchAdminList();
    this.getActiveStoresData();
  }

  data: any;


  LoadForm() {
    this.initForm();
    this.minDate = this.getMinDate();
    if(this.storeId == '%20'){
      this.deleteSwal.fire();
    }
    else{
      this.modalInstance.show();
    }
  }
  
  getMinDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0]; // Returns YYYY-MM-DD format
  }
  
  getBranchTableColumns(): any[] {
    const columns =[...BranchTable]
    if (this.permissionService.hasPermission(Permission.BRANCHEDIT) 
        || this.permissionService.hasPermission(Permission.BRANCHDELETE)
        || this.permissionService.hasPermission(Permission.BRANCHREACTIVE)) {
      columns.push({ title: 'Actions', value: 'action' });
    }
  
    return columns;
  }

  ngOnInit(): void {
    this.initForm();
    this.branchTable  = this.getBranchTableColumns();

  }
  
  ngAfterViewInit() {
    this.modalInstance = new Modal(this.formModalElement.nativeElement);
  }

  openModal() {
    this.modalInstance.show();
  }

  closeModal() {
    this.modalInstance.hide();
  }

  getActiveStoresData() {
    this.loaderService.show();
    this.commonProvider.GetMethod(this.apiURL.getStoreandBranchList, null).then((response: any) => {
      if (response.data) {
        this.storeList = response.data.allowedStores;
      } else {
        this.storeList = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching getActiveStoreListForBranch:', err);
    });
  }

  getBranchAdminList() {
    this.loaderService.show();
    this.commonProvider.GetMethod(this.apiURL.getBranchAdminListForBranch, null).then((response: any) => {
      console.log('response =>', response);
      if (response?.isSuccess && response.data) {
        this.branchAdminList = response.data;
      } else {
        this.branchAdminList = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching Branch Admin List For Branch:', err);
    });
  }

  getBranchList(){
    this.loaderService.show();
    this.commonProvider.GetMethod(this.apiURL.getBranchList + this.storeId, null).then((response: any) => {
      console.log('response =>', response);
      if (response.isSuccess && response?.data?.length > 0) {
        this.data = response.data;
      } else {
        this.data = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching Branch List:', err);
    });
  }

  initForm() {
    this.branchForm = this.fb.group({
      id: [],
      storeId:[this.storeId, 
        Validators.compose([
          Validators.required,
        ]),
      ],
      name: [, 
        Validators.compose([
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(150)
        ]),
      ],
      address: [,
        Validators.compose([
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(390),
        ]),
      ],
      city: [,
        Validators.compose([
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(100),
        ]),
      ],
      state: [,
        Validators.compose([
          Validators.required
        ]),
      ],
      zip: [,
        Validators.compose([
          Validators.required,
          Validators.pattern(/^\d{5}(-\d{4})?$/)
        ]),
      ],
      contactNo: [,
        Validators.compose([
          Validators.required,
          Validators.pattern('^[0-9]{9,13}$'),
        ]),
      ],
      box: [,
        Validators.compose([
          Validators.required,
          Validators.min(1),
          Validators.max(19),
        ]),
      ],
      scanOrder: [,
        Validators.compose([
          Validators.required
        ]),
      ],
      gameCodeLength: [,
        Validators.compose([
          Validators.required,
          Validators.pattern('^[0-9]{1,6}$'),
        ]),
      ],
      packCodeLength: [,
        Validators.compose([
          Validators.required,
          Validators.pattern('^[0-9]{1,9}$'),
        ]),
      ],
      ticketCodeLength: [
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern('^[0-9]{1,6}$'),
        ]),
      ],
      onlineCommission: [
        '',
        Validators.compose([
          Validators.required,
            Validators.min(0),
            Validators.max(100),
            Validators.pattern(/^(100(\.00?)?|(\d{1,2}(\.\d{1,2})?))$/),
        ]),
      ],
      instantCommission: [
        '',
        Validators.compose([
          Validators.required,
          Validators.min(0),
          Validators.max(100),
          Validators.pattern(/^(100(\.00?)?|(\d{1,2}(\.\d{1,2})?))$/),
        ]),
      ],
      validity: [
        '',
        Validators.compose([
          Validators.required,
        ]),
      ],
      branchAdminId: [
        [],
        Validators.compose([
          Validators.required,
        ]),
      ],
    });
  }

  updateBranchDetail(data: any) {
    this.isEdit = true;
    this.loaderService.show();
    this.commonProvider.GetMethod(this.apiURL.getBranch + data.id, null).then((response: any) => {
      if (response?.isSuccess && response.data) {
        this.editdata = response.data;
      } else {
      }
    }).catch((err: any) => {
      this.editdata = data;
      console.error('Error fetching stores:', err);
    }).finally(() => {
      this.loaderService.hide();
      this.branchForm.patchValue({
        storeId: this.editdata.parentId,
        name: this.editdata.name,
        address: this.editdata.address,
        city: this.editdata.city,
        state: this.editdata.state,
        zip: this.editdata.zip,
        contactNo: this.editdata.contactNo,
        box: this.editdata.box,
        scanOrder: this.ScanOrderMap[this.editdata.scanOrder],
        gameCodeLength: this.editdata.gameCodeLength,
        packCodeLength: this.editdata.packCodeLength,
        ticketCodeLength: this.editdata.ticketCodeLength,
        onlineCommission: this.editdata.onlineComission,
        instantCommission: this.editdata.instantComission,
        validity: moment(this.editdata.validity),
        branchAdminId: this.editdata.admins?.map((admin: any) => admin.id) || [],
        id: this.editdata.id,
      });
      console.log('this.branchForm =>',this.branchForm.value);
      
      this.openModal();
    });
  }

  removeBranch(response: any) {
    this.loaderService.show();
    console.log('data =>', response);
    if(response.type == Actions.DELETE) {}
    this.commonProvider.DeleteMethod(this.apiURL.deleteBranch ,'', response.data).then(async (response: any) => {
      if (response.isSuccess) {
        this.loaderService.hide();
        this.toastr.success('Branch removed Successfully');
        this.getBranchList();
      }
      else{
        this.loaderService.hide();
      }
    }).catch((err: any) => {
      this.loaderService.hide();
      console.log('err =>', err);
      this.toastr.error(err.error.message)
    })

    if(response.type == Actions.REACTIVE) {
      this.commonProvider.PutMethod(this.apiURL.reactiveBranch , response.data).then(async (response: any) => {
        if (response.isSuccess) {
          this.loaderService.hide();
          this.toastr.success('Branch re-active Successfully');
          this.getBranchList();
        }
        else{
          this.loaderService.hide();
        }

      }).catch((err: any) => {
        this.loaderService.hide();
        console.log('err =>', err);
        this.toastr.error(err.error.message)
      })
    }
  
  }

  submit() {
    this.loaderService.show();
    const formValue = this.branchForm.value;
    console.log('this.branchForm =>', this.branchForm);
    var formData = new FormData();
    formData.append("StoreID", formValue.storeId)
    formData.append("Name", formValue.name)
    formData.append("Address", formValue.address)
    formData.append("City", formValue.city,)
    formData.append("State", formValue.state)
    formData.append("Zip", formValue.zip)
    formData.append("ContactNo", formValue.contactNo)
    formData.append("Box", formValue.box)
    formData.append("ScanOrder", formValue.scanOrder)
    formData.append("GameCodeLength", formValue.gameCodeLength)
    formData.append("PackCodeLength", formValue.packCodeLength)
    formData.append("TicketCodeLength", formValue.ticketCodeLength)
    formData.append("InstantComission", formValue.instantCommission)
    formData.append("OnlineComission", formValue.onlineCommission)
    formData.append("Validity", moment(formValue.validity).format('YYYY-MM-DD'));
    console.log('formValue.branchAdminId =>',formValue.branchAdminId);
    
    formValue.branchAdminId.forEach((id: number) => {
      formData.append("Admins", id.toString());
    });
    if (this.isEdit) {
      formData.append("id", formValue.id)
      console.log(formData, 'formData edit')
      this.commonProvider.PutMethod(this.apiURL.updateBranch, formData).then(async (response: any) => {
        if (response.isSuccess) {
          this.loaderService.hide();
          this.toastr.success('Branch update Successfully');
          this.getBranchList();
          this.closeModal();
          this.isEdit = false;
          this.sharedService.setUpdateStoreList(true, this.storeId);
        }
        else{
          this.loaderService.hide();
        }
      }).catch((err: any) => {
        console.log('err =>', err);
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      })
    } else {
      this.commonProvider.PostMethod(this.apiURL.addBranch, formData).then(async (response: any) => {
        if (response.isSuccess) {
          this.loaderService.hide();
          this.toastr.success('Branch Added Successfully');
          this.getBranchList();
          this.closeModal();
          this.sharedService.setUpdateStoreList(true, this.storeId);
        }
        else{
          this.loaderService.hide();
        }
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

  allowOnlyDigits(event: Event): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/\D/g, '');
  }
}
