import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, EventEmitter, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, NgForm, Validators } from '@angular/forms';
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
import { CloseOutTable } from 'src/app/common/table-header';
import { BarcodeFormat } from '@zxing/library';
import { ZXingScannerComponent } from '@zxing/ngx-scanner';

@Component({
  selector: 'app-close-out',
  templateUrl: './close-out.component.html',
  styleUrl: './close-out.component.scss'
})
export class CloseOutComponent implements OnInit, OnDestroy {
  @ViewChild('selectStoreSwal', { static: false }) selectStoreSwal!: SwalComponent;
  @ViewChild('cameraPermissionModal', { static: false }) cameraPermissionModalElement!: ElementRef;
  cameraPermissionModalInstance!: Modal;
  isCollapsed1 = false;
  isCollapsed2 = true;
  closeBatchForm: FormGroup;
  isLoading = false;
  isEdit = false;
  editdata: any = [];
  apiURL = APIUrls;
  pageType = PageType.CLOSEOUT;
  datatableConfig: Config = {};
  data: any;
  swalOptions: SweetAlertOptions = {};
  closeOutTable: any = [];
  selectedBatchId = '';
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
  currentBatchDetailList: any = [];
  isBatchEdit = false;
  isBarcodeValid: boolean = false;
  barcodePattern: RegExp | null = null;
  barcodePatternPreview: string = '';
  storeId = '';
  branchId = '';
  showError: boolean = false;
  selectedBatch: string = '';
  selectedBatchDate: string = '';
  soldValue: number = 0;
  selectedBatchStoreBranchId: string = '';
  private destroy$ = new Subject<void>();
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
    this.minDate = this.getMinDate();
    this.watchCameraPermission();
    this.closeOutTable = this.getCloseOutTableColumns();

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
            this.getCloseOutData();
            this.getCurrentBatchDetailsCloseOut();
          }
        }
        this.isBatchEdit = false;
      })
  }

  getCurrentBatchDetailsCloseOut() {
    this.commonProvider.GetMethod(this.apiURL.currentBatchDetailsCloseOut, null).then((response: any) => {
      console.log('response currentBatchDetailsCloseOut =>', response)
      if (response?.isSuccess && response.data) {
        this.loaderService.hide();
        this.currentBatchDetailList = response.data;
        this.selectedBatchId = response.data['0'].id;
        console.log(this.selectedBatchId, response.data['0'], 'dsdasdasdas');
        this.formatBatchDate(response.data['0'].value);
      } else {
        this.currentBatchDetailList = [];
        this.loaderService.hide();
      }
      this.cdr.detectChanges();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching currentBatchDetailsCloseOut:', err);
    });
  }

  initForm() {
    const decimalPattern = /^-?(0|[1-9]\d{0,6})(\.\d{1,2})?$/;

    this.closeBatchForm = this.fb.group({
      instantSale: [this.soldValue ?? '', []],

      instantPaidout: ['', [Validators.required, Validators.pattern(decimalPattern)]],
      instantTotal: ['', []],

      onlineSale: ['', [Validators.required, Validators.pattern(decimalPattern)]],
      onlinePaidout: ['', [Validators.required, Validators.pattern(decimalPattern)]],
      onlineCancel: ['', [Validators.required, Validators.pattern(decimalPattern)]],
      onlineTotal: ['', []],

      cashBorrowed: ['', [Validators.required, Validators.pattern(decimalPattern)]],
      finalTotal: ['', []],
    });
    this.handleCalculations();
  }

  handleCalculations(): void {
    this.closeBatchForm.valueChanges.subscribe(val => {
      const instantSale = parseFloat(val.instantSale) || 0;
      const instantPaidout = parseFloat(val.instantPaidout) || 0;
      const instantTotal = instantSale - instantPaidout;

      const onlineSale = parseFloat(val.onlineSale) || 0;
      const onlinePaidout = parseFloat(val.onlinePaidout) || 0;
      const onlineCancel = parseFloat(val.onlineCancel) || 0;
      const onlineTotal = onlineSale - onlinePaidout - onlineCancel;

      const cashBorrowed = parseFloat(val.cashBorrowed) || 0;
      const finalTotal = instantTotal + onlineTotal + cashBorrowed;

      this.closeBatchForm.patchValue(
        {
          instantTotal: instantTotal.toFixed(2),
          onlineTotal: onlineTotal.toFixed(2),
          finalTotal: finalTotal.toFixed(2),
        },
        { emitEvent: false }
      );
    });
  }

  ngAfterViewInit() {
    this.cameraPermissionModalInstance = new Modal(this.cameraPermissionModalElement.nativeElement);
  }


  getCloseOutTableColumns(): any[] {
    const columns = [...CloseOutTable]
    if (this.permissionService.hasPermission(Permission.INVENTORYVIEW)) {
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

  getCloseOutData() {
    this.loaderService.show();
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.GetMethod(this.apiURL.getCloseOut + `${this.storeOrBranchId}/${param2}`, null).then((response: any) => {
      console.log('response CloseOut =>', response)
      if (response?.isSuccess && response.data) {
        this.loaderService.hide();
        this.data = response.data.map((item: any) => ({
          ...item,
          gameCode: item.game.code,
          gameName: item.game.name,
          gameTicketPrice: item.game.ticketPrice
        }));
      } else {
        this.data = [];
        this.loaderService.hide();
      }
      this.cdr.detectChanges();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching Active CloseOut:', err);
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
        this.commonProvider.PutMethod(this.apiURL.serachCloseOut + `${this.barcode}/${id}`, null).then((response: any) => {
          console.log('response=>', response.data);
          if (response?.isSuccess) {
            this.loaderService.hide();
            this.toastr.success('Pack Sold Successfully.');
            this.getCloseOutData();
          } else {
            console.log('response.error', response.message)
            this.loaderService.hide();
            this.toastr.error(response.message);
          }
        }).catch((err: any) => {
          this.loaderService.hide();
          console.log('err => ', err)
          this.toastr.error(err.error.message)

          console.error('Error search close out:', err.error.message);
        });
      }
      else {
        this.showError = true;
      }
      this.loaderService.hide();
    }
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

      this.loaderService.show();

      this.commonProvider.PostMethod(this.apiURL.scanCloseOut + '?storeBranchId=' + this.storeOrBranchId, formData).then(async (response: any) => {
        this.loaderService.hide();
        console.log('response=>', response.data);
        if (response?.isSuccess) {
          this.cameraPermissionModalInstance.hide();
          this.toastr.success('Pack Sold Successfully.');
          this.getCloseOutData();
        } else {
          this.toastr.error(response.message ?? 'Something went wrong');
        }
      }).catch((err: any) => {
        this.loaderService.hide();
        console.error('Error scan close out:', err);
      }).finally(() => {
        this.cameraPermissionModalInstance.hide();
      });
    }
    else {
      this.loaderService.hide();
      this.toastr.error('Scan code is not valid');
    }
  }

  getMinDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0]; // Returns YYYY-MM-DD format
  }

  onSalePack(response: any) {
    console.log('data =>', response);
    this.loaderService.show();
    this.commonProvider.PutMethod(this.apiURL.saleWholePackCloseOut + response.id, response.data).then(async (response: any) => {
      this.loaderService.hide();
      if (response.isSuccess) {
        this.toastr.success('Pack Sold Successfully.');
        this.barcode = '';
        this.getCloseOutData();
      } else {
        this.toastr.error(response.message)
      }
    }).catch((err: any) => {
      this.loaderService.hide();
      console.log('err =>', err);
      this.toastr.error(err.error.message)
    })
  }

  onRevertSoldPack(response: any) {
    console.log('data =>', response);
    this.loaderService.show();
    this.commonProvider.PutMethod(this.apiURL.revertpackSaleCloseOut + response.id, response.data).then(async (response: any) => {
      this.loaderService.hide();
      if (response.isSuccess) {
        this.toastr.success('Successfully reverted sale of requested pack.');
        this.getCloseOutData();
      } else {
        this.toastr.error(response.message)
      }
    }).catch((err: any) => {
      this.loaderService.hide();
      console.log('err =>', err);
      this.toastr.error(err.error.message)
    })
  }

  handleBatchChange(event: any) {
    const selectedIndex = event.target.selectedIndex;
    this.selectedBatchId = event.target?.value;
    const selectedBatch = this.currentBatchDetailList[selectedIndex];
    this.formatBatchDate(selectedBatch.value);
    if (selectedBatch.id) {
      const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');

      console.log('selectedBatchId', this.selectedBatchId, this.selectedBatchDate)
      // this.loaderService.show();
      this.commonProvider.GetMethod(this.apiURL.soldOutPackListCloseOut + `${this.selectedBatchStoreBranchId}/${param2}/${this.selectedBatchDate}`, null).then(async (response: any) => {
        // this.loaderService.hide();
        this.isBatchEdit = true;
        if (response?.isSuccess && response.data) {
          this.data = [...response.data];
        } else {
          this.data = [];
        }
        this.cdr.detectChanges();
      }).catch((err: any) => {
        this.loaderService.hide();
        console.log('err =>', err);
        this.toastr.error(err.error.message)
      })

      this.commonProvider.GetMethod(this.apiURL.getCloseOutCal + `${this.selectedBatch}/${this.selectedBatchStoreBranchId}`, null).then(async (response: any) => {
        // this.loaderService.hide();
        if (response?.isSuccess && response.data) {

          const instantSale = parseFloat(response.data.instantSale) || 0;
          const instantPaidout = parseFloat(response.data.instantPaidout) || 0;
          const instantTotal = parseFloat(response.data.instantTotal) || 0;

          const onlineSale = parseFloat(response.data.onlineSale) || 0;
          const onlinePaidout = parseFloat(response.data.onlinePaidout) || 0;
          const onlineCancel = parseFloat(response.data.onlineCancel) || 0;
          const onlineTotal = parseFloat(response.data.onlineTotal) || 0;

          const cashBorrowed = parseFloat(response.data.cashBorrowed) || 0;
          const finalTotal = parseFloat(response.data.finalTotal) || 0;

          this.closeBatchForm.patchValue(
            {
              instantSale: instantSale.toFixed(2),
              instantPaidout: instantPaidout.toFixed(2),
              onlineSale: onlineSale.toFixed(2),
              onlinePaidout: onlinePaidout.toFixed(2),
              onlineCancel: onlineCancel.toFixed(2),
              cashBorrowed: cashBorrowed.toFixed(2),
              instantTotal: instantTotal.toFixed(2),
              onlineTotal: onlineTotal.toFixed(2),
              finalTotal: finalTotal.toFixed(2),
            },
            { emitEvent: false }
          );
        }
        this.cdr.detectChanges();
      }).catch((err: any) => {
        this.loaderService.hide();
        console.log('err =>', err);
        this.toastr.error(err.error.message)
      })

    }
    else {
      this.isBatchEdit = false;
      this.getCloseOutData();
      this.closeBatchForm.patchValue(
        {
          instantPaidout: 0,
          onlineSale: 0,
          onlinePaidout: 0,
          onlineCancel: 0,
          cashBorrowed: 0,
        },
        { emitEvent: false }
      );
      this.loaderService.hide();
    }
  }

  onEdit() {
    const id = this.branchId ? this.branchId : this.storeId;
    // this.loaderService.show();

    const formValue = this.closeBatchForm.getRawValue();
    console.log('process closeBatch Form =>', formValue);
    var formData = new FormData();
    formData.append("InstantSale", formValue.instantSale)
    formData.append("InstantPaidout", formValue.instantPaidout)
    formData.append("InstantTotal", formValue.instantTotal)
    formData.append("OnlineSale", formValue.onlineSale)
    formData.append("OnlinePaidout", formValue.onlinePaidout)
    formData.append("OnlineCancel", formValue.onlineCancel)
    formData.append("OnlineTotal", formValue.onlineTotal)
    formData.append("CashBorrowed", formValue.cashBorrowed)
    formData.append("FinalTotal", formValue.finalTotal)
    formData.append("StoreBranchId", this.selectedBatchStoreBranchId)
    formData.append("BatchId", this.selectedBatch)

    this.commonProvider.PutMethod(this.apiURL.updateCloseOut, formData).then((response: any) => {
      console.log(response, 'response code')
      // this.loaderService.hide();
      if (response.isSuccess) {
        this.toastr.success('CloseOut Updated Successfully');
        this.getCloseOutData();
      } else {
      }
    }).catch((err: any) => {
      console.error('Error updateCloseOut :', err);
    });
  }

  OnDelete() {
    // this.loaderService.show();
    this.commonProvider.DeleteMethod(this.apiURL.deleteCloseOut + `${this.selectedBatch}/${this.selectedBatchStoreBranchId}`, null).then((response: any) => {
      console.log(response, 'response code')
      if (response.isSuccess) {
        this.toastr.success(' CloseOut Deleted  Successfully');
        this.getCloseOutData();
        // this.loaderService.hide();
      } else {
      }
    }).catch((err: any) => {
      console.error('Error in deleteCloseOut:', err);
    });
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

  formatBatchDate(value: string) {
    // Extract selectedBatch (before first ' - ')
    const firstDashIndex = value.indexOf(' - ');
    this.selectedBatch = value.substring(0, firstDashIndex).trim();

    // Extract Date inside [ ]
    const dateMatch = value.match(/\[(.*?)\]/);
    if (dateMatch) {
      const [day, month, year] = dateMatch[1].split('-');
      this.selectedBatchDate = `${month}-${day}-${year}`;
    } else {
      // fallback today's date if not found
      const today = new Date();
      this.selectedBatchDate = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}-${today.getFullYear()}`;
    }

    // Extract StoreBranchId inside ( )
    const idMatch = value.match(/\((\d+)\)/);
    this.selectedBatchStoreBranchId = idMatch ? idMatch[1] : '';
  }

  onSoldValueTotalChanged(total: any) {
    this.soldValue = total;
    this.closeBatchForm.patchValue({
      instantSale: total
    });
  }

  onsubmitForm() {
    const id = this.branchId ? this.branchId : this.storeId;
    if (!id) {
      this.selectStoreSwal.fire();
      return;
    }
    const formValue = this.closeBatchForm.getRawValue();
    console.log('process closeBatch Form =>', formValue);
    var formData = new FormData();
    formData.append("InstantSale", formValue.instantSale)
    formData.append("InstantPaidout", formValue.instantPaidout)
    formData.append("InstantTotal", formValue.instantTotal)
    formData.append("OnlineSale", formValue.onlineSale)
    formData.append("OnlinePaidout", formValue.onlinePaidout)
    formData.append("OnlineCancel", formValue.onlineCancel)
    formData.append("OnlineTotal", formValue.onlineTotal)
    formData.append("CashBorrowed", formValue.cashBorrowed)
    formData.append("FinalTotal", formValue.finalTotal)
    formData.append("StoreBranchId", id)
    formData.append("BatchId", this.selectedBatch)

    this.commonProvider.PostMethod(this.apiURL.addCloseOut, formData).then(async (response: any) => {
      console.log('report created => ', response)
      this.loaderService.hide();
      if (response.isSuccess) {
        this.getCloseOutData();
        this.getCurrentBatchDetailsCloseOut();
        this.toastr.success('Report created Successfully');
      }
      else {
      }
    }).catch((err: any) => {
      this.loaderService.hide();
      console.log('err =>', err);
      this.toastr.error(err.error.message)
    })
  }

  allowOnlyDigits(event: Event): void {
    const input = event.target as HTMLInputElement;

    // Replace anything that's not a digit or a dot
    let value = input.value.replace(/[^0-9.]/g, '');

    // Ensure only one dot is allowed
    const parts = value.split('.');
    if (parts.length > 2) {
      value = parts[0] + '.' + parts.slice(1).join('');
    }

    input.value = value;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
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
      this.hasPermission == false ? '' : this.hasPermission = false;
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
}
