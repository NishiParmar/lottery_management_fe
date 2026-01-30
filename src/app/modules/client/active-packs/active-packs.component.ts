import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, EventEmitter, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, NgForm, Validators } from '@angular/forms';
import { SwalComponent } from '@sweetalert2/ngx-sweetalert2';
import { Observable, Subject, takeUntil } from 'rxjs';
import { DataTablesResponse, IUserModel, UserService } from 'src/app/_fake/services/user-service';
import { SweetAlertOptions } from 'sweetalert2';
import { Config } from 'datatables.net';
import { PackTable } from 'src/app/common/table-header';
import { MatDialog } from '@angular/material/dialog';
import { Actions, PageType, Permission } from 'src/app/common/constant';
import { APIUrls } from 'src/app/common/end-point';
import { CommonProvider } from 'src/app/service/common';
import { Modal } from 'bootstrap';
import { WebcamImage, WebcamUtil } from 'ngx-webcam';
import { LoaderService } from 'src/app/service/loader.service';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from 'src/app/service/shared.service';
import { PermissionService } from 'src/app/service/permission.service';
import { BarcodeFormat } from '@zxing/library';
import { ZXingScannerComponent } from '@zxing/ngx-scanner';
import * as moment from 'moment';

@Component({
  selector: 'app-active-packs',
  templateUrl: './active-packs.component.html',
  styleUrl: './active-packs.component.scss'
})
export class ActivePacksComponent implements OnInit , AfterViewInit ,OnDestroy {
  @ViewChild('formModal', { static: false }) formModalElement!: ElementRef;
  @ViewChild('activeFormModal', { static: false }) activeFormModalElement!: ElementRef;
  @ViewChild('cameraPermissionModal', { static: false }) cameraPermissionModalElement!: ElementRef;
  @ViewChild('selectStoreSwal', { static: false }) selectStoreSwal!: SwalComponent;
  modalInstance!: Modal;
  activeModalInstance!: Modal;
  cameraPermissionModalInstance!: Modal;
  isCollapsed1 = false;
  isCollapsed2 = true;
  form: FormGroup;
  activeForm: FormGroup;
  isLoading = false;
  isEdit = false;
  editdata: any = [];
  apiURL = APIUrls;
  pageType = PageType.ACTIVEPACK;
  datatableConfig: Config = {};
  noticeSwal!: SwalComponent;
  data: any;
  gameList: any = [];
  swalOptions: SweetAlertOptions = {};
  packTable: any = [];
  permissionList = Permission;
  isBranchAll = false;
  isStoreAll= false;
  storeOrBranchId='';
  isStoreId=false;
  isBranchId=false;
  forAddStoreId ='';
  forAddBranchId ='';
  storeList:any=[];
  branchList:any=[];
  barcode: string = '';
  permissions = Permission;
  storeId='';
  branchId='';
  private destroy$ = new Subject<void>();
  isBarcodeValid: boolean = false;
  barcodePattern: RegExp | null = null;
  barcodePatternPreview: string = '';
  showError: boolean = false;
  @ViewChild(ZXingScannerComponent, { static: false }) scanner: ZXingScannerComponent | undefined;
  availableDevices: MediaDeviceInfo[] = [];
  selectedDevice: MediaDeviceInfo | undefined;
  selectedDeviceId: string = '';
  allowedFormats: BarcodeFormat[] = [BarcodeFormat.QR_CODE, BarcodeFormat.CODE_128];
  hasPermission = false;
  cameraErrorMessage: string = '';

  constructor(
    public dialog: MatDialog, 
    private fb: FormBuilder, 
    private commonProvider: CommonProvider,
    private loaderService: LoaderService,
    private toastr: ToastrService,
    private sharedService : SharedService,
    private permissionService : PermissionService,
    private cdr: ChangeDetectorRef,
  ) { 
    this.getActiveStoresData();
  }
 
  ngOnInit(): void {
    this.getGameList();
    this.initForm();
    this.packTable  = this.getPackTableColumns();
    this.watchCameraPermission();

    //shared service to get store or branch id
     this.sharedService.getDropdownValue
      .pipe(takeUntil(this.destroy$))
      .subscribe(response => {
        if (response) {
          this.forAddStoreId = response.storeId;
          if (this.forAddStoreId != "" && this.forAddStoreId != "%20") {
            this.branchList = this.storeList.find((e: any) => e.id == this.forAddStoreId)?.branch;
            this.forAddBranchId = response.branchId;
          }
        }
        if (response && !this.isEdit) {
          if (response.storeId != null && response.storeId == '%20') {
            this.isStoreAll = true;
            this.isBranchAll = false;
            this.isStoreId = false;
            this.storeId = '';
            this.storeOrBranchId = response.storeId;
          } else if (response.storeId != null && response.storeId != "") {
            this.isStoreAll = false;
            this.isStoreId = true;
            this.storeId = response.storeId;
            this.isBranchAll = false;
            this.storeOrBranchId = response.storeId;
          }

          if (response.branchId != null && response.branchId == '%20') {
            this.isStoreAll = false;
            this.isBranchAll = true;
            this.isBranchId = false;
            this.branchId = '';
            this.storeOrBranchId = response.branchId;
          } else if (response.branchId != null && response.branchId != "") {
            this.isBranchId = true;
            this.isBranchAll = false;
            this.branchId = response.branchId;
            this.storeOrBranchId = response.branchId;
          }
        if(this.storeOrBranchId){
          this.getActivePacksData();
        }
      }
    })
  }

  ngAfterViewInit() {
    this.modalInstance = new Modal(this.formModalElement.nativeElement);
    this.activeModalInstance = new Modal(this.activeFormModalElement.nativeElement);
    this.cameraPermissionModalInstance = new Modal(this.cameraPermissionModalElement.nativeElement);
  }


  getPackTableColumns(): any[] {
    const columns =[...PackTable]
    if (this.permissionService.hasPermission(Permission.ACTIVEPACKSEDIT) || this.permissionService.hasPermission(Permission.ACTIVEPACKSDELETE) || this.permissionService.hasPermission(Permission.ACTIVEPACKSACTIVE)) {
      columns.push({ title: 'Actions', value: 'action' });
    }
    return columns;
  } 

  dataURItoBlob(dataURI: string): Blob {
    const byteString = atob(dataURI.split(',')[1]);
    const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const uint8Array = new Uint8Array(arrayBuffer);
  
    for (let i = 0; i < byteString.length; i++) {
      uint8Array[i] = byteString.charCodeAt(i);
    }
  
    return new Blob([uint8Array], { type: mimeString });
  }

  getActivePacksData() {
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.GetMethod(this.apiURL.getPack + `${this.storeOrBranchId}/${param2}`, null).then((response: any) => {
      console.log('response pack =>', response )
      if (response?.isSuccess && response.data) {
        this.data = response.data.map((item: any) => ({
          ...item,
          gameCode: item.game.code,
          gameName: item.game.name,
          gameTicketPrice: item.game.ticketPrice
        }));
      } else {
        this.data = [];
      }
      this.cdr.detectChanges();
    }).catch((err: any) => {
      console.error('Error fetching Active Packs:', err);
    });
    const id = this.branchId ? this.branchId : this.storeId;
    if (id) {
      this.setRegexForSearch()
      this.showError = false;
    }
    else {
      this.barcodePattern = null;
      this.showError = false;
      this.barcode = ''
    }
  }

  initForm() {
    this.form = this.fb.group({
      game: [, [Validators.required]],
      pack_code: [, [Validators.required, Validators.pattern(/^\d{1,6}$/)]], // 0-999999
      pack_scan_code: [, [Validators.required, Validators.pattern(/^\d{0,20}$/)]], // 0-20 characters
      ticket_start_no: [, [Validators.required, Validators.pattern(/^\d{0,8}$/)]], // 0-8 characters
      no_of_ticket: [, [Validators.required, Validators.pattern(/^\d{0,5}$/)]], // 0-5 characters
      price: [, [Validators.required, Validators.pattern(/^\d{0,5}$/)]], // 0-5 characters
      valid_from: [{ value: '', disabled: true }, []],
      valid_upto: [{ value: '', disabled: true }, []],
      description: [, []],
      is_use_for_vending_machine: [, []],
      status: [1],
      activate_date:[],
      id:[],
      sold_tickets:[]
    });

    this.activeForm = this.fb.group({
      id: [],
      game_code: [{ value: '', disabled: true }],
      game_name: [{ value: '', disabled: true }],
      no_of_tickets: [{ value: '', disabled: true }],
      ticket_price: [{ value: '', disabled: true }],
      pack_code: [{ value: '', disabled: true }],
      ticket_start_no: [{ value: '', disabled: true }],
      no_of_ticket: [{ value: '', disabled: true }],
      total_price: [{ value: '', disabled: true }],
      valid_from: [{ value: '', disabled: true }],
      valid_upto: [{ value: '', disabled: true }],
      description: [{ value: '', disabled: true }],
    });  
  }

  updateActivePackDetail(data: any) {
    console.log('data =>',data);
    // this.loaderService.show();
    this.isEdit = true;
    this.commonProvider.GetMethod(this.apiURL.getPackbyId + data.id, null).then((response: any) => {
      if (response?.isSuccess && response.data) {
        this.loaderService.hide();
        this.editdata = response.data;
      } else {
        console.error('There is no data found!');
      }
    }).catch((err: any) => {
      this.editdata = data;
      this.loaderService.hide()
      console.error('Error fetching stores:', err);
    }).finally(() => {
      console.log('this.editdata =>',this.editdata);
      this.form.patchValue({
        game: this.editdata.game.code,
        pack_code: this.editdata.code,
        pack_scan_code: this.editdata.scanCode,
        ticket_start_no: this.editdata.ticketStartNo,
        no_of_ticket: this.editdata.ticketEndNo,
        price: this.editdata.game.ticketPrice,
        valid_from: this.formatDateTo(this.editdata.validFrom),
        valid_upto: this.formatDateTo(this.editdata.validTo),
        description: this.editdata.description,
        is_use_for_vending_machine: this.editdata.isUseForMachine,
        activate_date:this.editdata.activateDate,
        id:this.editdata.id,
        sold_tickets:this.editdata.soldTickets,
      });
      this.form.get('price')?.disable();
      this.form.get('no_of_ticket')?.disable();
      this.form.get('ticket_start_no')?.disable();
      this.openModal();
    })
  }

  removeActivePack(response: any) {
    this.loaderService.show();
    console.log('data =>', response);
    if(response.type == Actions.DELETE) {
      this.commonProvider.DeleteMethod(this.apiURL.deletePack ,'',response.data ).then(async (response: any) => {
        if (response.isSuccess) {
          this.toastr.success('Pack removed Successfully');
          this.getActivePacksData();
        }
        this.loaderService.hide();

      }).catch((err: any) => {
        console.log('err =>', err);
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      })
    }
  }

  activePack(response: any) {
    this.loaderService.show();
    console.log('data =>', response);
      this.commonProvider.PutMethod(this.apiURL.activePack, response.data ).then(async (response: any) => {
        if (response.isSuccess) {
          this.cameraPermissionModalInstance.hide();
          this.loaderService.hide();
          this.toastr.success('Pack activated Successfully');
          this.getActivePacksData();
        }
        else{
          this.loaderService.hide();
          this.toastr.error(response.message ?? 'Something went wrong');
        }
        this.loaderService.hide();
      }).catch((err: any) => {
        console.log('err =>', err);
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      })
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
      console.error('Error fetching getActiveStoreListForBranch:', err);
    });
  }

  getGameList(){
    this.loaderService.show();
    this.commonProvider.GetMethod(this.apiURL.allGame, null).then((response: any) => {
      console.log('game list=>', response);
      if (response?.isSuccess && response.data) {
        this.gameList = response.data;
        this.loaderService.hide();
      } else {
        this.gameList = [];
        this.loaderService.hide();
      }
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching Active Packs:', err);
    });
  } 

  // Open Add Edit modal
  openModal() {
    this.modalInstance.show();
  }
  
  // Close Add Edit modal
  closeModal() {
    this.modalInstance.hide();
  }

  submit() {
    this.loaderService.show();
    const formValue = this.form.getRawValue();
    console.log('this.storeForm =>', this.form);
    var formData = new FormData();
    formData.append("SoldTickets", formValue.sold_tickets)
    formData.append("IsDeleted", 'false')
    formData.append("ActivateDate", formValue.activate_date)
    formData.append("Status", formValue.status)
    formData.append("IsUseForMachine", formValue.is_use_for_vending_machine)
    formData.append("Description", formValue.description)
    formData.append("ValidTo", moment(formValue.valid_upto).format('YYYY-MM-DD'));
    formData.append("ValidFrom", moment(formValue.valid_from).format('YYYY-MM-DD'));
    formData.append("TicketEndNo", formValue.no_of_ticket)
    formData.append("TicketStartNo", formValue.ticket_start_no)
    formData.append("ScanCode", formValue.pack_scan_code)
    formData.append("Code", formValue.pack_code)
    formData.append("GameCode", formValue.game)
    formData.append("Id", formValue.id)
      console.log(formData, 'formData edit')
      this.commonProvider.PutMethod(this.apiURL.updatePack, formData).then(async (response: any) => {
        if (response.isSuccess) {
          this.toastr.success('Active Pack update Successfully');
          this.getActivePacksData();
          this.closeModal();
          this.isEdit = false;
          this.loaderService.hide();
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
  
  onSearch(): void {
    this.showError = true;

      if(!this.storeId && !this.branchId){ 
      this.selectStoreSwal.fire();
    }
    else{
      if (!this.barcode) {
        this.toastr.error('Please enter a valid code');
        return;
      }
      console.log(this.isBarcodeValid, 'this.isBarcodeValid')
      if (this.isBarcodeValid) {
        this.showError = false;
        const id = this.branchId ? this.branchId : this.storeId;
        this.loaderService.show();


      this.commonProvider.GetMethod(this.apiURL.detailPack+`${this.barcode}/${id}`, null).then((response: any) => {
        console.log('barcode=>', response.data);
        if (response?.isSuccess && response.data) {
          this.activeForm.patchValue({
            id: [response.data.id],
            game_code: [response.data.game.code],
            game_name: [response.data.game.name],
            no_of_tickets: [response.data.game.noOfTickets],
            ticket_price: [response.data.game.ticketPrice],
            pack_code: [response.data.code],
            ticket_start_no: [response.data.ticketStartNo],
            no_of_ticket: [response.data.game.noOfTickets],
            total_price: [response.data.ticketPrice],
            valid_from: [this.formatDate(response.data.validFrom)],
            valid_upto: [this.formatDate(response.data.validTo)],
            description: [response.data.description],
          });
          this.activeModalInstance.show();
        } else {
          console.log('response.error', response.error)
            const err = response.error.message;
            var match = err.match(/\[Message\]\s*(.*?)\s*\[StatusCode\]/);
            var message = match ? match[1].trim() : err;
            this.toastr.error(message);
        }
        this.loaderService.hide();
      }).catch((err: any) => {
        this.loaderService.hide();
        console.error('Error fetching Active Packs:', err);
      });
    }
      else {
        this.showError = true;
      }
      this.loaderService.hide();
    }
  }

  submitForm(){
    console.log('submitted');
    const formValue = this.activeForm.value;
    console.log('this.pack active Form =>', this.activeForm, formValue);
    this.activePack({ data: formValue.id });
    this.activeModalInstance.hide();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = (`0${date.getMonth() + 1}`).slice(-2);
    const day = (`0${date.getDate()}`).slice(-2);
    return `${year}-${month}-${day}`;
  }

  opencameraPermissionModal() {
    if(!this.storeOrBranchId || (this.storeOrBranchId == '%20' && this.isBranchAll == false)){ 
      this.selectStoreSwal.fire(); 
    }
    else{
      this.cameraPermissionModalInstance.show();
    }  
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  validateBarcode(value?: string): void {
    if (!this.storeId && !this.branchId) {
      this.selectStoreSwal.fire();
      return;
    }
    if (this.barcodePattern) {
      const rawValue = value ?? this.barcode;
      const cleanedBarcode = rawValue.trim();
      this.barcode = cleanedBarcode;
      this.isBarcodeValid = this.barcodePattern.test(cleanedBarcode);
      this.showError = !this.isBarcodeValid && this.barcode.length > 0;
    }
  }

  setRegexForSearch() {
    // regex for barcode
    const id = this.branchId ? this.branchId : this.storeId;
    this.commonProvider.GetMethod(this.apiURL.validateCode + `${id}`, null).then((response: any) => {
      if (response.data) {
        const totalLength = response.data.packCodeLength + response.data.gameCodeLength + response.data.ticketCodeLength;
        // Build the pattern dynamically
        const pattern = new RegExp(`^\\d{${totalLength}}$`);
        this.barcodePattern = pattern;
        const preview =
          `${'0'.repeat(response.data.packCodeLength)}-` +
          `${'0'.repeat(response.data.gameCodeLength)}-` +
          `${'0'.repeat(response.data.ticketCodeLength)}`;
        this.barcodePatternPreview = preview;
        this.validateBarcode(this.barcode)
      } else {
      }
    }).catch((err: any) => {
      console.error('Error fetching validateCode:', err);
    });
  }
  
  onScanSuccess(result: string) {
    this.cameraPermissionModalInstance.hide()
    console.log('Scanned result:', result);

    const video = document.querySelector('video');
    if (!video) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (context) {
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = canvas.toDataURL('image/png');
      console.log('Captured Image Base64:', imageData);
      const blob = this.dataURItoBlob(imageData);
      const formData = new FormData();
      formData.append('file', blob, 'capture.jpg');
      console.log(formData, 'formData12')

      this.loaderService.show();

      this.commonProvider.PostMethod(this.apiURL.scanPack+'?storeBranchId='+this.storeOrBranchId, formData).then(async (response: any) => {
        console.log('response =>', response)
        if (response.isSuccess) {
          if(response.data.id == 0){
            this.toastr.error('Unable to read the scan. Please try scanning again');
            this.loaderService.hide();
          }
          else{
            this.activePack({ data: [response.data.id] });
            this.loaderService.hide();
          }
        }
        else{
          this.loaderService.hide();
          this.toastr.error(response.message);
        }
      }).catch((err: any) => {
        console.log('err =>', err);
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      }).finally(() => {
        this.cameraPermissionModalInstance.hide();
      })
    }
    else {
      this.loaderService.hide();
      this.toastr.error('Scan code is not valid');
    }
  }

  async watchCameraPermission() {
    try {
      const result = await navigator.permissions.query({ name: 'camera' as PermissionName });

      // React to changes (like granting or revoking permission)
      result.onchange = () => {
        console.log('Camera permission changed:', result.state);

        if (result.state === 'granted') {
          this.hasPermission = true;
          this.cameraErrorMessage = '';
        } else {
          this.hasPermission = false;
          this.cameraErrorMessage = 'Camera permission is not granted.';
        }
      };
    } catch (error) {
      console.error('Permissions API not supported:', error);
    }
  }

  async askForPermission() {
    try {
      this.cameraErrorMessage = '';
      console.log('Requesting camera permission...');

      const constraints = {
        video: {
          deviceId: this.selectedDeviceId ? { exact: this.selectedDeviceId } : undefined
        }
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      stream.getTracks().forEach(track => track.stop());

      this.hasPermission = true;
      console.log('Permission granted!');
      this.loadVideoDevices();

    } catch (err: any) {
      console.error('Permission denied or error occurred:', err);
      this.hasPermission == false ? '' :  this.hasPermission = false;
      this.cameraErrorMessage = err ? err : 'Camera access error occurred';
      this.cdr.detectChanges();
    }
  }

  loadVideoDevices() {
    console.log('Loading video devices...');
    navigator.mediaDevices.enumerateDevices()
      .then(devices => {
        this.availableDevices = devices.filter(device => device.kind === 'videoinput');
        console.log('Available devices:', this.availableDevices);

        if (this.availableDevices.length > 0) {
          const preferredDevice = this.availableDevices.find(device =>
            device.label.toLowerCase().includes('screen-capture-recorder')
          );

          this.selectedDevice = preferredDevice || this.availableDevices[0];
          this.selectedDeviceId = this.selectedDevice.deviceId;

          console.log('Selected default device:', this.selectedDevice);
          this.cdr.detectChanges();
        } else {
          console.warn('No video devices found.');
        }
      })
      .catch(err => {
        console.error('Error loading video devices:', err);
      });
  }

  onDeviceChange(event: Event) {
    const deviceId = (event.target as HTMLSelectElement).value;
    const newDevice = this.availableDevices.find(dev => dev.deviceId === deviceId);

    if (newDevice) {
      this.selectedDevice = newDevice;
      this.selectedDeviceId = newDevice.deviceId;
      console.log('Changed to new device:', this.selectedDevice);
      console.log(this.hasPermission, 'this.hasPermission')
      if (!this.hasPermission) {
        this.askForPermission();
      } else {
        // Ensure the scanner updates properly if permission is already granted
        this.cdr.detectChanges();
      }
    } else {
      console.warn('Selected device not found:', deviceId);
    }
  } 

  formatDateTo(date: string) {
    return moment(date).toDate();
  }
}

