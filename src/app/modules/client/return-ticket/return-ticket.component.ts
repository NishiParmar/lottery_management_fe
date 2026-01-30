import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { PageType, Permission } from 'src/app/common/constant';
import { APIUrls } from 'src/app/common/end-point';
import { CommonProvider } from 'src/app/service/common';
import { LoaderService } from 'src/app/service/loader.service';
import { SharedService } from 'src/app/service/shared.service';
import { WebcamImage, WebcamUtil } from 'ngx-webcam';
import { SwalComponent } from '@sweetalert2/ngx-sweetalert2';
import { Modal } from 'bootstrap';
import { Observable, Subject, takeUntil } from 'rxjs'
import { BarcodeFormat } from '@zxing/library';
import { ZXingScannerComponent } from '@zxing/ngx-scanner';

@Component({
  selector: 'app-return-ticket',
  templateUrl: './return-ticket.component.html',
  styleUrl: './return-ticket.component.scss'
})
export class ReturnTicketComponent implements OnInit , AfterViewInit , OnDestroy {
  @ViewChild('cameraPermissionModal', { static: false }) cameraPermissionModalElement!: ElementRef;
  @ViewChild('selectStoreSwal', { static: false }) selectStoreSwal!: SwalComponent;
  permissions = Permission;
  barcode: string = '';
  apiURL = APIUrls;
  pageType = PageType.INVENTORY;
  isBranchAll = false;
  isStoreAll = false;
  storeOrBranchId = '';
  isStoreId = false;
  isBranchId = false;
  forAddStoreId = '';
  forAddBranchId = '';
  branchId='';
  storeId='';
  multipleCamerasAvailable = false;
  videoDevices: MediaDeviceInfo[] = [];
  displayInformation:any;
  isShow=false;
  cameraPermissionModalInstance!: Modal;
  activeModalInstance!: Modal;
  processBarcodeModalInstance!: Modal;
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
        private commonProvider: CommonProvider,
        private loaderService: LoaderService,
        private toastr: ToastrService,
         private sharedService: SharedService,
         private cdr: ChangeDetectorRef
  ){}

  ngOnInit(): void {
    this.watchCameraPermission();

     //shared service to get store or branch id
     this.sharedService.getDropdownValue
      .pipe(takeUntil(this.destroy$))
      .subscribe(response =>  {
      if(response){
        this.forAddStoreId=response.storeId;
        if(this.forAddStoreId != "" && this.forAddStoreId != "%20"){
          this.forAddBranchId=response.branchId;
        }
      }
      if(response){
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
      }
      if (this.branchId ? this.branchId : this.storeId) {
        this.setRegexForSearch()
        this.showError = false;
      }
    })
    }

   ngAfterViewInit() {
      this.cameraPermissionModalInstance = new Modal(this.cameraPermissionModalElement.nativeElement);
    }


  onSearch() {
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

      this.commonProvider.GetMethod(this.apiURL.searchReturnTicket + `${this.barcode}/${id}`, null).then((response: any) => {
        console.log('response =>',response);
        
        if (response.data && response.isSuccess) {
          this.displayInformation = response.data;
          this.isShow = true;
          console.log('isShow',this.isShow)
          this.loaderService.hide();
          this.cdr.detectChanges();
        } else {
          console.log('response.error', response.error)
          this.toastr.error(response.error.message);
          this.loaderService.hide();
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

  async opencameraPermissionModal() {
    if (!this.storeOrBranchId || (this.storeOrBranchId == '%20' && this.isBranchAll == false)) {
      this.selectStoreSwal.fire();
    }
    else {
     
      this.cameraPermissionModalInstance.show();
    }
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

      this.commonProvider.PostMethod(this.apiURL.scanReturnTicket + '?storeBranchId=' + this.storeOrBranchId, formData).then(async (response: any) => {
        console.log('response =>', response)
        if (response.isSuccess) {
          if (response.data.id == 0) {
            this.toastr.error('Unable to read the scan. Please try scanning again');
            this.loaderService.hide();
          }
          else {
              this.displayInformation = response.data;
              this.isShow = true;
              console.log('isShow',this.isShow)
              this.loaderService.hide();
              this.cdr.detectChanges();
          }
        }
        else {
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

  onReturn(){
    const formValue = this.displayInformation;
    var formData = new FormData();
    const endNo = formValue.packDetail.ticketEndNo - 1
    formData.append("PackId", formValue.packDetail.id)
    formData.append("StartNo", formValue.packDetail.ticketStartNo)
    formData.append("EndNo", endNo.toString())
      this.commonProvider.PostMethod(this.apiURL.returnTicket, formData).then(async (response: any) => {
        console.log('response =>', response)
        if (response.isSuccess) {
            this.toastr.success('Return ticket Successfully');
            this.loaderService.hide();
        }
        else {
          this.loaderService.hide();
          this.toastr.error(response.message);
        }
      }).catch((err: any) => {
        console.log('err =>', err);
        this.loaderService.hide();
        this.toastr.error(err.error.message)
      })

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

  refreshData(){
    this.barcode = '';
    this.displayInformation = [];
    this.isShow = false;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
