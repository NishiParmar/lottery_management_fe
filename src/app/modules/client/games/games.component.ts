import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, EventEmitter, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, NgForm, Validators } from '@angular/forms';
import { SwalComponent } from '@sweetalert2/ngx-sweetalert2';
import { Observable, Subject, takeUntil } from 'rxjs';
import { DataTablesResponse, IUserModel, UserService } from 'src/app/_fake/services/user-service';
import { SweetAlertOptions } from 'sweetalert2';
import { Config } from 'datatables.net';
import { GameTable } from 'src/app/common/table-header';
import { MatDialog } from '@angular/material/dialog';
import { Actions, PageType, Permission } from 'src/app/common/constant';
import { Modal } from 'bootstrap';
import { CommonProvider } from 'src/app/service/common';
import { APIUrls } from 'src/app/common/end-point';
import { LoaderService } from 'src/app/service/loader.service';
import { PermissionService } from 'src/app/service/permission.service';
import { SharedService } from 'src/app/service/shared.service';
import { ToastrService } from 'ngx-toastr';
@Component({
  selector: 'app-games',
  templateUrl: './games.component.html',
  styleUrl: './games.component.scss'
})
export class GamesComponent implements OnInit , OnDestroy  {
  @ViewChild('formModal', { static: false }) formModalElement!: ElementRef;
  modalInstance!: Modal;
  @ViewChild('selectStoreSwal', { static: false }) deleteSwal!: SwalComponent;
  swalOptions: SweetAlertOptions = { buttonsStyling: false };
  isCollapsed1 = false;
  isCollapsed2 = true;
  form: FormGroup;
  isLoading = false;
  pageType = PageType.GAME
  users: DataTablesResponse;
  isEdit = false;
  editdata: any = [];
  datatableConfig: Config = {};
  data: any;
  gameTable = GameTable;
  apiURL = APIUrls;
  permissions = Permission;
  gameListTable = GameTable;
  isBranchAll = false;
  isStoreAll= false;
  storeOrBranchId:any =null;
  isStoreId=false;
  isBranchId=false;
  page=1;
  storeList:any=[];
  branchList:any=[];
  forAddStoreId ='';
  forAddBranchId ='';
  
  gameCodeLength:number = 0;
  packCodeLength:number = 0;
  ticketCodeLength:number = 0;
  private destroy$ = new Subject<void>();
  
  searchValue:string;
  sortBy: string;
  sortByDesc: boolean=false;
  pageNumber:number= 0;
  pageSize:number= 5;
  storeBranchID: null;
  allFilter: number= 1;
  status=null;
  totalRecord :number;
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
    this.gameListTable  = this.getGameTableColumns();  
    //shared service to get store or branch id
    this.sharedService.getDropdownValue
    .pipe(takeUntil(this.destroy$))
    .subscribe(response =>  {
      if(response){
        this.forAddStoreId=response.storeId;
        if(this.forAddStoreId != "" && this.forAddStoreId != "%20"){
          this.branchList = this.storeList.find((e:any)=> e.id == this.forAddStoreId)?.branch;
          this.forAddBranchId=response.branchId;
        }
      }
      console.log('response =>',response);
      
      if(response && !this.isEdit){
        if(response.storeId != null && response.storeId == '%20'){
          this.storeOrBranchId = null;
          this.isStoreAll = true;
          this.isBranchAll = false;
          console.log('1 =>');
        }else if(response.storeId != null && response.storeId != ""){
          this.isStoreAll = false;
          this.isStoreId = true;
          this.isBranchAll = false;
          this.storeOrBranchId = response.storeId;
          console.log('2 =>');
        }
        
        if(response.branchId != null && response.branchId == '%20'){
          this.isStoreAll = false;
          this.storeOrBranchId = null;
          this.isBranchAll = true;
          console.log('3 =>');
        }else if(response.branchId != null && response.branchId != ""){
          this.isBranchId = true;
          this.isBranchAll = false;
          this.storeOrBranchId = response.branchId;
          console.log('4 =>');
        }
        
        if(this.storeOrBranchId){
          this.getGamesData();
        }
      }
    })
    console.log(' this.storeOrBranchId =>', this.storeOrBranchId);
    
  }

  getStoreData(){
    this.sharedService.getDropdownValue
    .pipe(takeUntil(this.destroy$))
    .subscribe(response =>  {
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
          this.getGamesData();
        }
      }
    })
  }
  
  // Table columns permission wise
  getGameTableColumns(): any[] {
    const columns =[...GameTable]

    if (this.permissionService.hasPermission(Permission.GAMEEDIT) || this.permissionService.hasPermission(Permission.GAMEDELETE) || this.permissionService.hasPermission(Permission.GAMEREACTIVE)) {
      columns.push({ title: 'Actions', value: 'action' });
    }
    return columns;
  }

  getGamesData() {
    this.loaderService.show();
    console.log('this.storeOrBranchId =>',this.storeOrBranchId);
    
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : null);
    let obj ={
          searchValue: this.searchValue,
          sortBy  :  this.sortBy ,
          sortByDesc: this.sortByDesc,
          pageNumber: this.pageNumber,
          pageSize: this.pageSize,
          id: this.storeOrBranchId != '%20' ? this.storeOrBranchId : null,
          allFilter: param2,
          status: this.status
      }
      // + `${this.storeOrBranchId}/${param2}
    this.commonProvider.PostMethod(this.apiURL.getGames,obj ).then((response: any) => {
      if (response?.isSuccess && response.data) {
        this.data = response.data;
        this.totalRecord = response.data.totalRecords;
      } else {
        this.data=[];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching games:', err);
    });
  }
  
  LoadForm() {
    if(this.forAddStoreId == '%20'){
      this.deleteSwal.fire();
    }
    else{
      this.initForm();
      this.getValidityCode(this.storeOrBranchId)
      this.openModal();
    }
  }
  
  // Check modal instance
  ngAfterViewInit() {
    this.modalInstance = new Modal(this.formModalElement.nativeElement);
  }
  
  initForm() {
    this.form = this.fb.group({
      id:[],
      storeId:[this.forAddStoreId],
      branchId:[this.forAddBranchId],
      code: [, [Validators.required]],
      game_name: [, [Validators.required]],
      reorder_level: [, [Validators.required]],
      commission: [, [Validators.required]],
      price: [, [Validators.required]],
      no_of_ticket: [, [Validators.required]],
      description: [, [Validators.required]],
    });
  }
  
  updateGameDetail(data: any) {
    this.isEdit = true;
    this.editdata = data;
    this.form.patchValue({
      id: this.editdata.id,
      code: this.editdata.code,
      game_name: this.editdata.name,
      reorder_level: this.editdata.reorderLevel,
      commission: this.editdata.commission,
      price: this.editdata.ticketPrice,
      no_of_ticket: this.editdata.noOfTickets,
      description: this.editdata.description,
    });
    this.findStoreAndBranchById(this.editdata.storeBranchId);
    this.openModal();
  }
  
  // Find store or branch from storeBranchId for edit
  findStoreAndBranchById(id: number) {
    const foundStore = this.storeList.find((store:any) => store.id == id);
    if (foundStore) {
      // If it's a store ID, set the store and reset branch
      this.form.controls.storeId.setValue(foundStore.id);
      this.form.controls.storeId.updateValueAndValidity();
      this.branchList = foundStore.branch
      // this.selectedBranch = null;
    } else {
      // If it's not a store, check which store contains the branch
      for (let store of this.storeList) {
        const foundBranch = store.branch.find((branch:any) => branch.id === id)
        if (foundBranch) {
          // Set both store and branch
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
  
  // Get list of active store for store dropdown
  getActiveStoresData() {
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
      console.error('Error fetching getActiveStoreListForBranch in game:', err);
    });
  }
  
  removeGame(response: any) {
    this.loaderService.show();
    
    console.log('data =>', response);
    if(response.type == Actions.DELETE){
      this.commonProvider.DeleteMethod(this.apiURL.deleteGame ,'', response.data).then(async (response: any) => {
        if (response.isSuccess) {
          this.loaderService.hide();
          this.toastr.success('Game removed Successfully');
          this.getGamesData();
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
      this.commonProvider.PutMethod(this.apiURL.reactiveGame, response.data).then(async (response: any) => {
        if (response.isSuccess) {
          this.loaderService.hide();
          this.toastr.success('Game re-active Successfully');
          this.getGamesData();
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
  
  getValidityCode(id: any){
    this.commonProvider.GetMethod(this.apiURL.validateCode+id).then(async (response: any) => {
      if (response.isSuccess) {
        this.gameCodeLength = response.data.gameCodeLength;
        const patternRegex = new RegExp(`^\\d{${this.gameCodeLength}}$`);
        this.form.controls.code.setValidators([
          Validators.required,
          Validators.pattern(patternRegex)
        ]);
        this.form.controls.code.updateValueAndValidity();
        if(this.isEdit){
          this.form.controls.code.markAsTouched();
        }
        this.cdr.detectChanges();
      }
    }).catch((err: any) => {
      console.log('err =>', err);
    })
  }
  
  // Change event of store dropdown for getting branch list
  onStoreChange(event: any){
    const selectedStoreId = event.target?.value;
    this.form.controls.branchId.setValue("");
    this.form.controls.branchId.updateValueAndValidity();
    const selectedStoreBranch = this.storeList.find((e:any) => e.id == selectedStoreId);
    this.branchList = selectedStoreBranch?.branch;
    this.getValidityCode(selectedStoreId);
  }
  
  onBranchChange(event: any){
    const selectedBranchId = event.target?.value;
    this.getValidityCode(selectedBranchId);
  }
  
  submit() {
    this.loaderService.show();
    const formValue = this.form.value;
    console.log('this.form =>', this.form);
    var formData = new FormData();
    formData.append("Code", formValue.code)
    formData.append("Name", formValue.game_name)
    formData.append("ReorderLevel", formValue.reorder_level)
    formData.append("Commission", formValue.commission)
    formData.append("TicketPrice", formValue.price)
    formData.append("NoOfTickets", formValue.no_of_ticket)
    formData.append("Description", formValue.description)
    formData.append("StoreBranchId", formValue.branchId ?  formValue.branchId : formValue.storeId)
    if (this.isEdit) {
      formData.append("id", formValue.id)
      console.log(formData, 'formData edit')
      this.commonProvider.PutMethod(this.apiURL.updateGame, formData).then(async (response: any) => {
        if (response.isSuccess) {
          this.loaderService.hide();
          this.toastr.success('Game update Successfully');
          this.isEdit = false;
        }
        else{
          this.loaderService.hide();
        }
        this.closeModal();
      }).catch((err: any) => {
        console.log('err =>', err);
        this.closeModal();
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      })
    } else {
      this.commonProvider.PostMethod(this.apiURL.addGame, formData).then(async (response: any) => {
        if (response.isSuccess) {
          this.loaderService.hide();
          this.toastr.success('Game Added Successfully');
        }
        else{
          this.loaderService.hide();
        }
        this.closeModal();
      }).catch((err: any) => {
        this.loaderService.hide();
        console.log('err =>', err);
        this.closeModal();
        this.toastr.error(err.error.message)
      })
    }
  }
  // Open Add Edit modal
  openModal() {
    this.modalInstance.show();
  }
  
  // Close Add Edit modal
  closeModal() {
    this.modalInstance.hide();
  }

  tableAction(response: any){
    console.log('response =>',response);
    if(response.search){
      this.searchValue =  response.search;
      this.getGamesData();
    }

    if(response.sortBy && response.sortColumn){
      this.sortBy =  response.sortColumn;
      this.sortByDesc =  response.sortBy == 'desc' ? true :false ;
      this.getGamesData();
    }

    //  if(response.sortBy && response.sortColumn){
    //   this.sortBy =  response.sortColumn;
    //   this.sortByDesc =  response.sortBy == 'desc' ? true :false ;
    //   this.getGamesData();
    // }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
}
