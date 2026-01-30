import { ChangeDetectorRef, Component, ElementRef, EventEmitter, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { SwalComponent } from '@sweetalert2/ngx-sweetalert2';
import { Config } from 'datatables.net';
import { Observable, Subject, takeUntil } from 'rxjs';
import { DataTablesResponse, IUserModel } from 'src/app/_fake/services/user-service';
import { Actions, PageType, Permission } from 'src/app/common/constant';
import { BankDepositTable } from 'src/app/common/table-header';
import { SweetAlertOptions } from 'sweetalert2';
import { APIUrls } from 'src/app/common/end-point';
import { CommonProvider } from 'src/app/service/common';
import { Modal } from 'bootstrap';
import { LoaderService } from 'src/app/service/loader.service';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from 'src/app/service/shared.service';
import { PermissionService } from 'src/app/service/permission.service';
@Component({
  selector: 'app-bank-deposit',
  templateUrl: './bank-deposit.component.html',
  styleUrl: './bank-deposit.component.scss'
})

export class BankDepositComponent implements OnInit , OnDestroy{
  @ViewChild('formModal', { static: false }) formModalElement!: ElementRef;
  @ViewChild('selectStoreSwal', { static: false }) selectStoreSwal!: SwalComponent;
  swalOptions: SweetAlertOptions = { buttonsStyling: false };
  form: FormGroup;
  pageType = PageType.BANKDEPOSITE;
  apiURL = APIUrls;
  users: DataTablesResponse;
  datatableConfig: Config = {};
  isEdit = false;
  editdata: any = [];
  data: any;
  bankDepositTable = BankDepositTable
  storeId='';
  branchId='';
  isBranchAll = false;
  isStoreAll = false;
  storeOrBranchId = '';
  isStoreId = false;
  isBranchId = false;
  forAddStoreId = '';
  forAddBranchId = '';
  storeList: any = [];
  branchList: any = [];
  private destroy$ = new Subject<void>();
  modalInstance!: Modal;
  permissions = Permission;

  constructor(
     public dialog: MatDialog,
        private fb: FormBuilder,
        private commonProvider: CommonProvider,
        private loaderService: LoaderService,
        private toastr: ToastrService,
        private sharedService: SharedService,
        private permissionService: PermissionService,
        private cdr: ChangeDetectorRef,
  ) { 
    this.getActiveStoresData();
  }

  ngOnInit(): void {
    this.initForm();
    //shared service to get store or branch id
        this.sharedService.getDropdownValue
        .pipe(takeUntil(this.destroy$))
        .subscribe(response  => {
          if(response){
            this.forAddStoreId=response.storeId;
            if(this.forAddStoreId != "" && this.forAddStoreId != "%20"){
              this.branchList = this.storeList.find((e:any)=> e.id == this.forAddStoreId)?.branch;
              this.forAddBranchId=response.branchId;
            }
          }
          if(response && !this.isEdit){
            if(response.storeId != null && response.storeId == '%20'){
              this.isStoreAll = true;
              this.isBranchAll = false;
              this.isStoreId = false;
              this.storeId = '';
              this.storeOrBranchId = response.storeId;
            }else if(response.storeId != null && response.storeId != ""){
              this.isStoreAll = false;
              this.isStoreId = true;
              this.storeId = response.storeId;
              this.isBranchAll = false;
              this.storeOrBranchId = response.storeId;
            }
    
            if(response.branchId != null && response.branchId == '%20'){
              this.isStoreAll = false;
              this.isBranchAll = true;
              this.isBranchId = false;
              this.branchId = '';
              this.storeOrBranchId = response.branchId;
            }else if(response.branchId != null && response.branchId != ""){
              this.isBranchId = true;
              this.isBranchAll = false;
              this.branchId = response.branchId;
              this.storeOrBranchId = response.branchId;
            }
            
            if(this.storeOrBranchId){
             this.getBankDepositData();
            }
          }
        })
  }

  getBankDepositData() {
    this.loaderService.show();
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.GetMethod(this.apiURL.getBankData + `${this.storeOrBranchId}/${param2}`, null).then((response: any) => {
      console.log('response inventory =>', response)
      if (response?.isSuccess && response.data) {
        this.data = response.data;
      } else {
        this.data = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      console.error('Error fetching Active Inventory:', err);
    });
  }


  LoadForm() {
    if(this.forAddStoreId == '%20'){
      this.selectStoreSwal.fire();
    }
    else{
      this.initForm();
      this.openModal();
    }
  }

  initForm() {
    this.form = this.fb.group({
      id:[],
      storeId:[this.forAddStoreId],
      branchId:[this.forAddBranchId],
      amount: [
        '',
        [
          Validators.required,
          Validators.min(1),
          Validators.max(999999),
        ],
      ],
      note: [
        '',
        [
          Validators.required,
          Validators.minLength(1),
          Validators.maxLength(250),
        ],
      ],
      transaction_date:[new Date().toISOString().split('T')[0]]
    });
  }

  getBankTableColumns(): any[] {
      const columns = [...BankDepositTable]
      if (this.permissionService.hasPermission(Permission.BANKDEPOSITEDELETE) || this.permissionService.hasPermission(Permission.BANKDEPOSITEEDIT) || this.permissionService.hasPermission(Permission.BANKDEPOSITEREACTIVE)) {
        columns.push({ title: 'Actions', value: 'action' });
      }
      return columns;
  }

   // Check modal instance
   ngAfterViewInit() {
    this.modalInstance = new Modal(this.formModalElement.nativeElement);
  }

  updateBankDepositDetail(data: any) {
    console.log('data =>', data);
    this.isEdit = true;
    this.editdata = data;
    console.log('this.editdata =>', this.editdata);

    this.form.patchValue({
      id: this.editdata.id,
      amount: this.editdata.amount,
      transaction_date: this.editdata.transactionDate,
      note: this.editdata.notes,
    });
    this.findStoreAndBranchById(this.editdata.storeBranchId);
    this.openModal();
  }

   // Open Add Edit modal
   openModal() {
    this.modalInstance.show();
  }

  // Close Add Edit modal
  closeModal() {
    this.modalInstance.hide();
  }


  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

   // Edit button click event from table
    updateEmployeeDetail(data: any) {
      this.loaderService.show();
      console.log('data =>', data);
      this.initForm();
      this.isEdit = true;      
      this.getEmployeebyId(data.id);
      this.loaderService.hide();
    }
  
    // API call for get employee details by Id and set it into form
    getEmployeebyId(id:number){
      this.loaderService.show();
      this.commonProvider.GetMethod(this.apiURL.getBankById + id, null).then((response: any) => {
        console.log('response.data =>',response.data);
        
        if (response?.isSuccess && response.data) {
          this.editdata = response.data;
        } else {
        }

      }).catch((err: any) => {
        console.error('Error fetching stores:', err);
      }).finally(() => {
        console.log('this.editdata =>',this.editdata);
        this.loaderService.hide();
        this.form.patchValue({
            first_name: this.editdata.firstName,
            last_name: this.editdata.lastName,
            email: this.editdata.email,
            contactNo: this.editdata.phoneNumber,
            id: this.editdata.id,
            permissions:this.editdata.permissions,
        });
        console.log('from here? =>');
        this.findStoreAndBranchById(this.editdata.storeBranchId);
        console.log('this.form.value =>',this.form.value);
        this.openModal();
      });
    }

    // Find store or branch from storeBranchId for edit
    findStoreAndBranchById(id: number) {
      const foundStore = this.storeList.find((store:any) => store.id == id);
      if (foundStore) {
        this.form.controls.storeId.setValue(foundStore.id);
        this.form.controls.storeId.updateValueAndValidity();
        this.branchList = foundStore.branch;
      } else {
        for (let store of this.storeList) {
          const foundBranch = store.branch.find((branch:any) => branch.id === id)
          if (foundBranch) {
            this.form.controls.storeId.setValue(store.id);
            this.branchList = store.branch;
            this.form.controls.branchId.setValue(foundBranch.id);
            this.form.controls.storeId.updateValueAndValidity();
            this.form.controls.branchId.updateValueAndValidity();
            break;
          }
        }
      }
    }
    
    // Delete employee function
    removeBankDeposit(response: any) {
      this.loaderService.show();
      console.log('data =>', response);
      if(response.type == Actions.DELETE) {
      this.commonProvider.DeleteMethod(this.apiURL.removeBank ,'',response.data ).then(async (response: any) => {
        if (response.isSuccess) {
          this.toastr.success('Bank Deposite removed Successfully');
          this.getBankDepositData();
        }
        this.loaderService.hide();

      }).catch((err: any) => {
        console.log('err =>', err);
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      })
      }

      if(response.type == Actions.REACTIVE) {
      this.commonProvider.PutMethod(this.apiURL.reactiveBank ,  response.data).then(async (response: any) => {
        if (response.isSuccess) {
          this.toastr.success('Bank Deposite Re-active Successfully');
          this.getBankDepositData();
        }
        this.loaderService.hide();
      }).catch((err: any) => {
        console.log('err =>', err);
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      })
      }
    
    }

    // Save button event for Add or Edit API call
    submit(){
    this.loaderService.show();
    console.log('this.form.value =>',this.form.value);
    
    const formValue = this.form.value;
    var formData = new FormData();

    if(this.isEdit){
      formData.append("StoreBranchId", formValue.branchId ?  formValue.branchId : formValue.storeId)
      formData.append("TransactionDate", formValue.transaction_date)
      formData.append("Amount", formValue.amount)
      formData.append("Notes", formValue.note)
      formData.append("IsDeleted", 'false')
      formData.append("Id", formValue.id)

      this.commonProvider.PutMethod(this.apiURL.updateBank, formData).then(async (response: any) => {
        if (response.isSuccess) {
          this.toastr.success('Bank Deposite Updated Successfully');
          this.getBankDepositData();
          this.closeModal();
          this.isEdit = false;
        }
        this.loaderService.hide();
      }).catch((err: any) => {
        console.log('err =>', err);
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      })
    }else{
      formData.append("StoreBranchId", formValue.branchId ?  formValue.branchId : formValue.storeId)
      formData.append("TransactionDate", formValue.transaction_date)
      formData.append("Amount", formValue.amount)
      formData.append("Notes", formValue.note)
      formData.append("IsDeleted", 'false')

      this.commonProvider.PostMethod(this.apiURL.addBank, formData).then(async (response: any) => {
        if (response.isSuccess) {
          this.toastr.success('Bank Deposite Added Successfully');
          this.getBankDepositData();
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
  
  // Get list of active store for store dropdown
  getActiveStoresData() {
    this.loaderService.show();
    this.commonProvider.GetMethod(this.apiURL.getStoreandBranchList, null).then((response: any) => {
      if (response.data) {
        this.storeList = response.data.allowedStores;
      } else {
      }
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching getActiveStoreListForBranch in game:', err);
    });
  }

  // Change event of store dropdown for getting branch list
  onStoreChange(event: any){
    const selectedStoreId = event.target?.value;
    console.log('selectedStoreId =>',selectedStoreId);
    
    this.form.controls.branchId.setValue("");
    this.form.controls.branchId.updateValueAndValidity();
    const selectedStoreBranch = this.storeList.find((e:any) => e.id == selectedStoreId);
    console.log('selectedStoreBranch =>',selectedStoreBranch);
    
    this.branchList = selectedStoreBranch?.branch;
  }
  
  onBranchChange(event: any){
    const selectedBranchId = event.target?.value;
  }
}
