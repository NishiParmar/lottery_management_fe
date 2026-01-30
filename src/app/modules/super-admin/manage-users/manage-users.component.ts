import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Config } from 'datatables.net';
import { UserTable } from 'src/app/common/table-header';
import { MatDialog } from '@angular/material/dialog';
import { Actions, PageType, Permission } from 'src/app/common/constant';
import { CommonProvider } from 'src/app/service/common';
import { APIUrls } from 'src/app/common/end-point';
import { Modal } from 'bootstrap';
import { SharedService } from 'src/app/service/shared.service';
import { PermissionService } from 'src/app/service/permission.service';
import { SweetAlertOptions } from 'sweetalert2';
import { SwalComponent } from '@sweetalert2/ngx-sweetalert2';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from 'src/app/service/loader.service';
import { Subject, takeUntil } from 'rxjs';

interface Permission {
  id: number;
  name: string;
  childPermissions?: Permission[];
  checked?: boolean;
  indeterminate?: boolean;
}
@Component({
  selector: 'app-manage-users',
  templateUrl: './manage-users.component.html',
  styleUrl: './manage-users.component.scss'
})
export class ManageUsersComponent implements OnInit , OnDestroy {
  @ViewChild('formModal', { static: false }) formModalElement!: ElementRef;
  modalInstance!: Modal;
  @ViewChild('selectStoreSwal', { static: false }) deleteSwal!: SwalComponent;
  swalOptions: SweetAlertOptions = { buttonsStyling: false };
  isCollapsed1 = false;
  isCollapsed2 = true;
  form: FormGroup;
  isLoading = false;
  pageType = PageType.EMPLOYEE
  datatableConfig: Config = {};
  data: any;
  isEdit = false;
  editdata: any = [];
  userListTable = UserTable;
  isScan = false
  apiURL = APIUrls;
  isBranchAll = false;
  isStoreAll= false;
  storeOrBranchId='';
  isStoreId=false;
  isBranchId=false;
  page=1;
  permissionList:Permission[]=[];
  storeList:any=[];
  branchList:any=[];
  filteredPermissions: string[] = [];
  noPermission=false;
  forAddStoreId ='';
  forAddBranchId ='';
  permissions = Permission;
  private destroy$ = new Subject<void>();

  constructor(
    public dialog: MatDialog, 
    private fb: FormBuilder, 
    private commonProvider: CommonProvider,
    private sharedService : SharedService,
    private permissionService: PermissionService,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef,
    private loaderService: LoaderService
  ) { 
      this.getActiveStoresData();
    }

    ngOnInit(): void {
      this.initForm();
      this.userListTable  = this.getStoreTableColumns();  

      //shared service to get store or branch id
      this.sharedService.getDropdownValue
        .pipe(takeUntil(this.destroy$))
        .subscribe((response:any) =>  {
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
              this.storeOrBranchId = response.storeId;
            }else if(response.storeId != null && response.storeId != ""){
              this.isStoreAll = false;
              this.isStoreId = true;
              this.isBranchAll = false;
              this.storeOrBranchId = response.storeId;
            }

            if(response.branchId != null && response.branchId == '%20'){
              this.isStoreAll = false;
              this.isBranchAll = true;
              this.storeOrBranchId = response.branchId;
            }else if(response.branchId != null && response.branchId != ""){
              this.isBranchId = true;
              this.isBranchAll = false;
              this.storeOrBranchId = response.branchId;
            }
            
            if(this.storeOrBranchId){
              this.getEmployeesData();
            }
          }
        })
      }

    getStoreData(){
       //shared service to get store or branch id
      this.sharedService.getDropdownValue
      .pipe(takeUntil(this.destroy$))
      .subscribe((response:any) =>  {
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
            this.storeOrBranchId = response.storeId;
          }else if(response.storeId != null && response.storeId != ""){
            this.isStoreAll = false;
            this.isStoreId = true;
            this.isBranchAll = false;
            this.storeOrBranchId = response.storeId;
          }

          if(response.branchId != null && response.branchId == '%20'){
            this.isStoreAll = false;
            this.isBranchAll = true;
            this.storeOrBranchId = response.branchId;
          }else if(response.branchId != null && response.branchId != ""){
            this.isBranchId = true;
            this.isBranchAll = false;
            this.storeOrBranchId = response.branchId;
          }
          
          if(this.storeOrBranchId){
            this.getEmployeesData();
          }
        }
      })
    }

    // Table columns permission wise
    getStoreTableColumns(): any[] {
    const columns =[...UserTable]
    
      if (this.permissionService.hasPermission(Permission.EMPLOYEEEDIT) || this.permissionService.hasPermission(Permission.EMPLOYEEDELETE)  || this.permissionService.hasPermission(Permission.EMPLOYEEREACTIVE)) {
        columns.push({ title: 'Actions', value: 'action' });
      }
    
      return columns;
    }

    // Get employee table data
    getEmployeesData() {
      this.loaderService.show();
      const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
      this.commonProvider.GetMethod(this.apiURL.getEmployeeList + `${this.storeOrBranchId}/${param2}` , null).then((response: any) => {
      console.log('response =>',response);
        if (response?.isSuccess && response.data) {
          this.data = response.data;
        } else {
          this.data=[];
        }
        this.cdr.detectChanges();
        this.loaderService.hide();
      }).catch((err: any) => {
        this.loaderService.hide();
        console.error('Error fetching employees:', err);
      });
    }

    // Check modal instance
    ngAfterViewInit() {
      this.modalInstance = new Modal(this.formModalElement.nativeElement);
    }
    
    // Add Edit form initialization
    initForm() {
      this.form = this.fb.group({
        id:[],
        storeId:[this.forAddStoreId],
        branchId:[this.forAddBranchId],
        first_name: [, [Validators.required]],
        last_name: [, [Validators.required]],
        email: [,[Validators.required, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/)]],
        contactNo: [,[Validators.required,Validators.pattern('^[0-9]{9,13}$')]],
        permissions: ([]),
        password: [,[Validators.required,Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)]],
        confirmPassword: [,[Validators.required]],
      },{
        validators: this.commonProvider.matchPasswords('password', 'confirmPassword')
      });
      // const selectedStore = this.storeList.find((e:any) => e.id == this.storeOrBranchId);
      // this.branchList = selectedStore?.branch;
    }

    // Click event of add employee button
    LoadForm() {
      if(this.forAddStoreId == '%20'){
        this.deleteSwal.fire();
      }
      else{
        this.getAllPermission();
        this.initForm();
        this.page  = 1;
        this.openModal();
      }
    }

    // Get list of active store for store dropdown
    getActiveStoresData(callback?: Function) {
      this.loaderService.show();
      this.commonProvider.GetMethod(this.apiURL.getStoreandBranchList, null).then((response: any) => {
        if (response.data) {
          this.storeList = response.data.allowedStores;
          this.getStoreData();
        } else {
        }
        this.loaderService.hide();
      }).catch((err: any) => {
        this.loaderService.hide();
        console.error('Error fetching getActiveStoreListForBranch:', err);
      });
    }

    // Get all permission list for form
    getAllPermission(){
      this.commonProvider.GetMethod(this.apiURL.getPermissionList , null).then((response: any) => {
        console.log('permission response =>',response);
         if (response?.isSuccess && response.data) {
           this.permissionList = response.data;
           console.log('this.permissionList =>',this.permissionList);
         } else {
        }
       }).catch((err: any) => {
         console.error('Error fetching employees:', err);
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

    // Next button click event
    onNext(){
     console.log('this.page =>',this.page);
     
      if(this.page == 1){
        if(this.form.valid){
          this.page = this.page + 1;
        }else{

        }
      }else{
        if(this.page == 2){
          this.form.controls.permissions.setValue(this.getSelectedPermissions());
            if(this.form.value.permissions.length == 0 && !this.isEdit){
              this.noPermission = true;
            }else{
              if((this.isEdit || !this.isEdit) && this.getSelectedPermissions().length > 0){
                this.noPermission = false;
                this.page = this.page + 1;
              }
              else{
                this.noPermission = true;
              }
             
            }
        }else{
          this.page = this.page + 1;
        }
      }
      

      console.log('this.page =>',this.page);
      
    }

    onBack(){
      this.page = this.page -1;
    }

    // Save button event for Add or Edit API call
    onSave(){
      this.loaderService.show();
      console.log('this.form.value =>',this.form.value);
      
      const formValue = this.form.value;
      var formData = new FormData();

      if(this.isEdit){
        formData.append("StoreBranchId", formValue.branchId ?  formValue.branchId : formValue.storeId)
        formData.append("FirstName", formValue.first_name)
        formData.append("LastName", formValue.last_name)
        formData.append("PhoneNumber", formValue.contactNo)
        formData.append("Password", formValue.password)
        formData.append("Id", formValue.id)
        const selectedPermissions = this.getSelectedPermissions() // Your function returning an array
    
        selectedPermissions.forEach(permissionId => {
          formData.append('Permissions', permissionId.toString()); // Append each permission separately
        });
        this.commonProvider.PutMethod(this.apiURL.updateEmployee, formData).then(async (response: any) => {
          if (response.isSuccess) {
            this.toastr.success('Employee Updated Successfully');
            this.getEmployeesData();
            this.page = 1;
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
        formData.append("FirstName", formValue.first_name)
        formData.append("LastName", formValue.last_name)
        formData.append("Email", formValue.email)
        formData.append("PhoneNumber", formValue.contactNo)
        formData.append("Password", formValue.password)
        const selectedPermissions = this.getSelectedPermissions() // Your function returning an array
    
        selectedPermissions.forEach(permissionId => {
          formData.append('Permissions', permissionId.toString()); // Append each permission separately
        });
    
      
        this.commonProvider.PostMethod(this.apiURL.addEmployee, formData).then(async (response: any) => {
          if (response.isSuccess) {
            this.toastr.success('Employee Added Successfully');
            this.getEmployeesData();
            this.page = 1;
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

    // Edit button click event from table
    updateEmployeeDetail(data: any) {
      this.loaderService.show();
      this.getAllPermission();
      console.log('data =>', data);
      this.initForm();
      this.isEdit = true;
      this.page  = 1;
      this.form.controls.password.clearValidators()
      this.form.controls.confirmPassword.clearValidators()
      
      this.getEmployeebyId(data.id);
      this.loaderService.hide();
    }

    // API call for get employee details by Id and set it into form
    getEmployeebyId(id:number){
      this.loaderService.show();
      this.commonProvider.GetMethod(this.apiURL.getEmployeebyId + id, null).then((response: any) => {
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
        this.setSelectedPermissions(this.editdata.permissions);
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
    removeEmployee(response: any) {
      this.loaderService.show();
      console.log('data =>', response);
     if(response.type == Actions.DELETE) {
      this.commonProvider.DeleteMethod(this.apiURL.deleteEmployee ,'',response.data ).then(async (response: any) => {
        if (response.isSuccess) {
          this.toastr.success('Employee removed Successfully');
          this.getEmployeesData();
        }
        this.loaderService.hide();

      }).catch((err: any) => {
        console.log('err =>', err);
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      })
     }

     if(response.type == Actions.REACTIVE) {
      this.commonProvider.PutMethod(this.apiURL.reactiveEmployee ,  response.data).then(async (response: any) => {
        if (response.isSuccess) {
          this.toastr.success('Employee Re-active Successfully');
          this.getEmployeesData();
        }
        this.loaderService.hide();
      }).catch((err: any) => {
        console.log('err =>', err);
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      })
     }
   
    }
    
    toggleParent(permission: any) {
      permission.childPermissions.forEach((child:any) => {
        child.checked = permission.checked;
      });
     
      permission.indeterminate = false;
      if(this.getSelectedPermissions().length > 0){
        this.noPermission = false;
      }else{
        this.noPermission = false;
      }
    }
    
    // Change event of permission child 
    toggleChild(permission: any) {
      const allChecked = permission.childPermissions.every((child:any) => child.checked);
      const someChecked = permission.childPermissions.some((child:any) => child.checked);
      permission.checked = allChecked;
      permission.indeterminate = !allChecked && someChecked;
      if(this.getSelectedPermissions().length > 0){
        this.noPermission = false;
      }else{
        this.noPermission = false;
      }
    }

    // Get Flat Array of selected permission
    getSelectedPermissions(): number[] {
      let selectedIds: number[] = [];

      this.permissionList.forEach(parent => {
        let isParentIncluded = false;

        parent.childPermissions?.forEach(child => {
          if (child.checked) {
            selectedIds.push(child.id); // Add child ID if selected
            isParentIncluded = true; // Mark parent as needed
          }
        });

        // Add parent ID if either the parent is checked or any child is selected
        if (parent.checked || isParentIncluded) {
          selectedIds.push(parent.id);
        }
      });

      console.log('selectedIds =>', selectedIds);
      return selectedIds;
    }

    // Bind permission for edit
    setSelectedPermissions(selectedIds: number[]): void {
      this.permissionList.forEach((parent:any) => {
        let isParentChecked = selectedIds.includes(parent.id); // Check if parent is in selected list
        let selectedChildren = 0;
    
        parent.childPermissions.forEach((child:any) => {
          if (selectedIds.includes(child.id)) {
            child.checked = true; // Mark child as checked
            selectedChildren++;
          } else {
            child.checked = false;
          }
        });
    
        if (selectedChildren === parent.childPermissions.length) {
          parent.checked = true;
          parent.indeterminate = false;
        } else if (selectedChildren > 0) {
          parent.checked = false;
          parent.indeterminate = true;
        } else {
          parent.checked = isParentChecked;
          parent.indeterminate = false;
        }
      });
    }

    // Get Store and Branch Name for display of step 3
    getStore(type:string,storeBranchId:number){
      let Name ;
      if(type == 'store'){
        let StoreName = this.storeList.find((e:any) => e.id == storeBranchId );
        if(StoreName){
          Name = StoreName.name
        }
      }

      if(type == 'branch'){
        let BranchName = this.branchList.find((e:any) => e.id == storeBranchId );
        if(BranchName){
          Name = BranchName.name
        }
      }
      return Name;
    }

    // Getting parent permission while display on step 3
    isPermissionSelected(permission: any): boolean {
      return (
        this.form.value.permissions.includes(permission.id) ||
        permission.childPermissions.some((child: any) => this.form.value.permissions.includes(child.id))
      );
    }
    
     // Getting child permission while display on step 3
    hasSelectedChild(permission: any): boolean {
      return permission.childPermissions.some((child: any) => this.form.value.permissions.includes(child.id));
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
  
}

