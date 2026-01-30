import { ChangeDetectorRef, Component, ElementRef, EventEmitter, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SwalComponent } from '@sweetalert2/ngx-sweetalert2';
import { Observable } from 'rxjs';
import { DataTablesResponse } from 'src/app/_fake/services/user-service';
import { MatDialog } from '@angular/material/dialog';
import { Config } from 'datatables.net';
import { SweetAlertOptions } from 'sweetalert2';
import { CommonProvider } from 'src/app/service/common';
import { APIUrls } from 'src/app/common/end-point';
import { Actions, PageType, Permission } from 'src/app/common/constant';
import { Modal } from 'bootstrap';
import { StateList } from 'src/app/common/state';
import { ToastrService } from 'ngx-toastr';
import { PermissionService } from 'src/app/service/permission.service';
import { SharedService } from 'src/app/service/shared.service';
import { StoreTable } from 'src/app/common/table-header';
import { LoaderService } from 'src/app/service/loader.service';
import * as moment from 'moment';

@Component({
  selector: 'app-manage-store',
  templateUrl: './manage-store.component.html',
  styleUrl: './manage-store.component.scss'
})
export class ManageStoreComponent implements OnInit {
  @ViewChild('formModal', { static: false }) formModalElement!: ElementRef;
  modalInstance!: Modal;
  storeTable :any=[];
  isCollapsed1 = false;
  isCollapsed2 = true;
  pageType = PageType.STORE;
  hasError: boolean;
  storeForm: FormGroup;
  isLoading = false;
  datatableConfig: Config = {};
  apiURL = APIUrls
  isEdit = false;
  editdata: any = [];
  stateList = StateList;
  storeAdminList: any = [];
  minDate: string = '';

  private ScanOrderMap: Record<string, string> = {
    'Ascending': '0',
    'Descending': '1'
  };

  permissionList = Permission;
  constructor(
    public dialog: MatDialog,
    private fb: FormBuilder,
    private commonProvider: CommonProvider,
    private toastr: ToastrService,
    private permissionService : PermissionService,
    private cdr: ChangeDetectorRef,
    private sharedService : SharedService,
    private loaderService: LoaderService
  ) { 
    
    this.getStoreAdminList();
    this.getStoresData();
  }

  data: any;

  LoadForm() {
    this.initForm();
    this.minDate = this.getMinDate();
    this.modalInstance.show();
  }

  getMinDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0]; // Returns YYYY-MM-DD format
  }

  getStoreTableColumns(): any[] {
    const columns =[...StoreTable]
    if (this.permissionService.hasPermission(Permission.STOREEDIT) || this.permissionService.hasPermission(Permission.STOREDELETE) || this.permissionService.hasPermission(Permission.STOREREACTIVE)) {
      columns.push({ title: 'Actions', value: 'action' });
    }
    return columns;
  }

  ngOnInit(): void {
    this.initForm();
    this.storeTable  = this.getStoreTableColumns();    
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

  getStoresData() {
    this.loaderService.show();
    this.commonProvider.GetMethod(this.apiURL.getStoreList, null).then((response: any) => {
      if (response?.isSuccess && response.data.length > 0) {
        this.data = response.data;
        this.loaderService.hide();
      } else {
        this.data = [];
        this.loaderService.hide();
      }
      this.cdr.detectChanges();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching stores:', err);
    });
  }

  getStoreAdminList() {
    this.loaderService.show();
    this.commonProvider.GetMethod(this.apiURL.getStoreAdminListForStore, null).then((response: any) => {
      console.log('response =>2', response);
      if (response?.isSuccess && response.data) 
      {
        this.loaderService.hide();
        this.storeAdminList = response.data;
        this.cdr.detectChanges();
      } else {
        this.loaderService.hide();
      }
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching stores:', err);
    });
  }

  initForm() {
    this.storeForm = this.fb.group({
      id: [],
      name: [, Validators.compose([Validators.required])],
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
        ]),
      ],
      packCodeLength: [,
        Validators.compose([
          Validators.required,
        ]),
      ],
      ticketCodeLength: [
        '',
        Validators.compose([
          Validators.required,
        ]),
      ],
      onlineCommission: [
        '',
        Validators.compose([
          Validators.required,
        ]),
      ],
      instantCommission: [
        '',
        Validators.compose([
          Validators.required,
        ]),
      ],
      validity: [
        '',
        Validators.compose([
          Validators.required,
        ]),
      ],
      storeAdminId: [
        [],
        Validators.compose([
          Validators.required,
        ]),
      ],
    });
  }

  updateStoreDetail(data: any) {
    this.loaderService.show();
    this.isEdit = true;
    this.commonProvider.GetMethod(this.apiURL.getStore + data.id, null).then((response: any) => {
      if (response?.isSuccess && response.data) {
        // this.loaderService.hide();
        this.editdata = response.data;
      } else {
        console.error('There is no data found!');
      }
    }).catch((err: any) => {
      this.editdata = data;
      console.error('Error fetching stores:', err);
    }).finally(() => {
      this.loaderService.hide();
      this.storeForm.patchValue({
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
        storeAdminId: this.editdata.admins?.map((admin: any) => admin.id) || [],
        id: this.editdata.id,
      });
      this.openModal();
    });
  }

  removeStore(response: any) {
    this.loaderService.show();

    console.log('data =>', response);
    if(response.type == Actions.DELETE){
      this.commonProvider.DeleteMethod(this.apiURL.deleteStore ,'', response.data).then(async (response: any) => {
        if (response.isSuccess) {
          this.loaderService.hide();
          this.toastr.success('Store removed Successfully');
          this.getStoresData();
        }else{
          this.loaderService.hide();
          this.toastr.error(response.message)
        }
      }).catch((err: any) => {
        this.loaderService.hide();
        console.log('err =>', err);
        this.toastr.error(err.error.message)
      })
    }

    if(response.type == Actions.REACTIVE){
      this.commonProvider.PutMethod(this.apiURL.reactiveStore , response.data).then(async (response: any) => {
        if (response.isSuccess) {
          this.loaderService.hide();
          this.toastr.success('Store re-active Successfully');
          this.getStoresData();
        }else{
          this.loaderService.hide();
          this.toastr.error(response.message)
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
    const formValue = this.storeForm.value;
    console.log('this.storeForm =>', this.storeForm);
    var formData = new FormData();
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
    formValue.storeAdminId.forEach((id: number) => {
      formData.append("Admins", id.toString());
    });
    console.log(this.modalInstance, 'this.modalInstance')
    if (this.isEdit) {
      formData.append("id", formValue.id)
      console.log(formData, 'formData edit')
      this.commonProvider.PutMethod(this.apiURL.updateStore, formData).then(async (response: any) => {
        if (response.isSuccess) {
          this.toastr.success('Store update Successfully');
          this.getStoresData();
          this.closeModal();
          this.isEdit = false;
          this.sharedService.setUpdateStoreList(true, '');
          this.loaderService.hide();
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
      this.commonProvider.PostMethod(this.apiURL.addStore, formData).then(async (response: any) => {
        if (response.isSuccess) {
          this.loaderService.hide();
          this.toastr.success('Store Added Successfully');
          this.getStoresData();
          this.sharedService.setUpdateStoreList(true, '');
          this.isEdit = false;
          this.closeModal(); // Hide modal after a slight delay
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
  allowOnlyDigits(event: Event): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/\D/g, '');
  }

}
