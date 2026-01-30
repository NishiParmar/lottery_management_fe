import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, EventEmitter, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, NgForm, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { SwalComponent } from '@sweetalert2/ngx-sweetalert2';
import { Observable, Subject, takeUntil } from 'rxjs';
import { DataTablesResponse, IUserModel, UserService } from 'src/app/_fake/services/user-service';
import { SweetAlertOptions } from 'sweetalert2';
import { Config } from 'datatables.net';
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
import { InventoryTable } from 'src/app/common/table-header';
import { BarcodeFormat } from '@zxing/library';
import { ZXingScannerComponent } from '@zxing/ngx-scanner';
import * as moment from 'moment';

@Component({
  selector: 'app-inventory',
  templateUrl: './inventory.component.html',
  styleUrl: './inventory.component.scss'
})

export class InventoryComponent implements OnInit, OnDestroy {
  @ViewChild('selectStoreSwal', { static: false }) selectStoreSwal!: SwalComponent;
  @ViewChild('cameraPermissionModal', { static: false }) cameraPermissionModalElement!: ElementRef;
  @ViewChild('processBarcodeFormModal', { static: false }) processBarcodeFormModalElement!: ElementRef;
  cameraPermissionModalInstance!: Modal;
  activeModalInstance!: Modal;
  processBarcodeModalInstance!: Modal;
  isCollapsed1 = false;
  isCollapsed2 = true;
  form: FormGroup;
  processBarcodeForm: FormGroup;
  isLoading = false;
  isEdit = false;
  editdata: any = [];
  apiURL = APIUrls;
  pageType = PageType.INVENTORY;
  datatableConfig: Config = {};
  noticeSwal!: SwalComponent;
  data: any;
  swalOptions: SweetAlertOptions = {};
  inventoryTable: any = [];
  permissionList = Permission;
  isBranchAll = false;
  isStoreAll = false;
  storeOrBranchId = '';
  isStoreId = false;
  isBranchId = false;
  forAddStoreId = '';
  forAddBranchId = '';
  storeList: any = [];
  branchList: any = [];
  barcode: string = '';
  permissions = Permission;
  minDate: string = '';
  isBarcodeValid: boolean = false;
  barcodePattern: RegExp | null = null;
  barcodePatternPreview: string = '';
  storeId = '';
  branchId = '';
  showError: boolean = false;
  @ViewChild(ZXingScannerComponent, { static: false }) scanner: ZXingScannerComponent | undefined;
  availableDevices: MediaDeviceInfo[] = [];
  selectedDevice: MediaDeviceInfo | undefined;
  selectedDeviceId: string = '';
  allowedFormats: BarcodeFormat[] = [BarcodeFormat.QR_CODE, BarcodeFormat.CODE_128];
  hasPermission = false;
  cameraErrorMessage: string = '';

  private destroy$ = new Subject<void>();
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

  ngOnInit(): void {
    // this.getActivePacksData();
    this.initForm();
    console.log('Component loaded. Waiting for user to grant permission.');

    this.minDate = this.getMinDate();
    this.watchCameraPermission();

    this.inventoryTable = this.getInventoryTableColumns();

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

          if (this.storeOrBranchId) {
            this.getInventoryData();
          }
        }
      })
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

      this.commonProvider.PostMethod(this.apiURL.scanInventory + '?storeBranchId=' + this.storeOrBranchId, formData).then(async (response: any) => {
        console.log('response =>', response)
        if (response.isSuccess && response.data.game) {
          this.loaderService.hide();
          this.processBarcodeForm.patchValue({
            game_code: response.data.game.code,
            game_name: response.data.game.name,
            no_of_tickets: response.data.game.noOfTickets,
            ticket_price: response.data.game.ticketPrice,
            pack_code: response.data.code,
            ticket_start_no: response.data.ticketStartNo,
            ticket_end_no: response.data.game.noOfTickets -1 ,
            no_of_ticket: response.data.game.noOfTickets,
            total_price: response.data.game.ticketPrice,
            valid_from: '',
            valid_upto: '',
            description: '',
            // sold_tickets: response.data.soldTickets,
          });
          this.processBarcodeModalInstance.show();
        }
        else {
          this.loaderService.hide();
          this.toastr.error('Scan code is not valid');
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


  initForm() {
    this.processBarcodeForm = this.fb.group({
      game_code: [{ value: '', disabled: true }],
      game_name: [{ value: '', disabled: true }],
      no_of_tickets: [{ value: '', disabled: true }],
      ticket_price: [{ value: '', disabled: true }],
      pack_code: [{ value: '', disabled: true }],
      ticket_start_no: [{ value: '', disabled: true  }],
      ticket_end_no: [{ value: '', disabled: true }],
      no_of_ticket: [{ value: '', disabled: true }],
      total_price: [{ value: '', disabled: true }],
      valid_from: [{ value: '' }],
      valid_upto: [{ value: '' }],
      description: [{ value: '' }],
      sold_tickets: [{ value: '' }],
    }, {
      validators: this.validDateRangeValidator()
    });
  }

  ngAfterViewInit() {
    this.cameraPermissionModalInstance = new Modal(this.cameraPermissionModalElement.nativeElement);
    this.processBarcodeModalInstance = new Modal(this.processBarcodeFormModalElement.nativeElement);
  }


  getInventoryTableColumns(): any[] {
    const columns = [...InventoryTable]
    if (this.permissionService.hasPermission(Permission.ACTIVEPACKSVIEW)) {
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

  getInventoryData() {
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.GetMethod(this.apiURL.getInventory + `${this.storeOrBranchId}/${param2}`, null).then((response: any) => {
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

  opencameraPermissionModal() {
    if (!this.storeOrBranchId || (this.storeOrBranchId == '%20' && this.isBranchAll == false)) {
      this.selectStoreSwal.fire();
    }
    else {
      this.cameraPermissionModalInstance.show();
    }
  }

  onSearch(): void {
    this.showError = true;
    if (!this.storeId && !this.branchId) {
      this.selectStoreSwal.fire();
    }
    else {
      if (!this.barcode) {
        this.toastr.error('Please enter a valid code');
        return;
      }
      console.log(this.isBarcodeValid, 'this.isBarcodeValid')
      if (this.isBarcodeValid) {
        this.showError = false;
        const id = this.branchId ? this.branchId : this.storeId;
        this.loaderService.show();
        this.commonProvider.GetMethod(this.apiURL.detailInventory + `${this.barcode}/${id}`, null).then((response: any) => {
          console.log('barcode=>', response.data);
          if (response?.isSuccess && response.data.game) {
            this.processBarcodeForm.patchValue({
              game_code: response.data.game.code,
              game_name: response.data.game.name,
              ticket_price: response.data.game.ticketPrice,
              no_of_tickets: response.data.game.noOfTickets,
              pack_code: response.data.code,
              ticket_start_no: response.data.ticketStartNo,
              ticket_end_no: response.data.game.noOfTickets - 1 ,
              no_of_ticket: response.data.game.noOfTickets,
              total_price: response.data.game.ticketPrice,
              valid_from: '',
              valid_upto: '',
              description: '',
              // sold_tickets: response.data.soldTickets,
            });
            this.processBarcodeModalInstance.show();
          } else {
            this.toastr.error('Barcode is not valid');
          }
          this.loaderService.hide();
        }).catch((err: any) => {
          this.loaderService.hide();
          console.error('Error fetching Invenory detail:', err);
        });
      }
      else {
        this.showError = true;
      }
      this.loaderService.hide();
    }
  }

  submitForm() {
    console.log('submitted');
    const formValue = this.processBarcodeForm.getRawValue();
    console.log('process Barcode Form =>', formValue);
    this.loaderService.show();
    var formData = new FormData();
    formData.append("GameCode", formValue.game_code)
    formData.append("Code", formValue.pack_code)
    formData.append("TicketStartNo", formValue.ticket_start_no)
    formData.append("TicketEndNo", formValue.ticket_end_no)
    formData.append("ValidFrom", moment(formValue.valid_from).format('YYYY-MM-DD'));
    formData.append("ValidTo", moment(formValue.valid_upto).format('YYYY-MM-DD'));
    formData.append("Description", formValue.description)
    formData.append("ScanCode", this.barcode)
    // formData.append("SoldTickets", formValue.sold_tickets)

    this.commonProvider.PostMethod(this.apiURL.addPack, formData).then(async (response: any) => {
      console.log('add pack response => ', response)
      if (response.isSuccess) {
        this.getInventoryData();
        this.processBarcodeModalInstance.hide();
        this.toastr.success('Pack added Successfully');
        // this.sharedService.setUpdateStoreList(true);
        this.loaderService.hide();
      }
      else {
        this.loaderService.hide();
      }
    }).catch((err: any) => {
      console.log('err =>', err);
      this.loaderService.hide();
      this.processBarcodeModalInstance.hide();
      this.toastr.error(err.error.message)
    })

  }

  getMinDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0]; // Returns YYYY-MM-DD format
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
  validDateRangeValidator(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const from = group.get('valid_from')?.value;
      const to = group.get('valid_upto')?.value;
  
      if (from && to && new Date(to) <= new Date(from)) {
        group.get('valid_upto')?.setErrors({ invalidRange: true });
        return { invalidRange: true };
      }
  
      if (group.get('valid_upto')?.hasError('invalidRange')) {
        group.get('valid_upto')?.setErrors(null);
      }
  
      return null;
    };
  }
}