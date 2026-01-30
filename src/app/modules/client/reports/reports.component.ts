import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { SwalComponent } from '@sweetalert2/ngx-sweetalert2';
import { SweetAlertOptions } from 'sweetalert2';
import { Actions, ReportType, DateRangeType, Permission } from 'src/app/common/constant';
import { APIUrls } from 'src/app/common/end-point';
import { CurrentStockByGameReport, ReorderLevelReport, ActivePackbyGamesReport, BankDepositeReport, ReturnTicketReport, TicketReport, DailyShiftReport, SalesReport, SalesReportByGame, DetailedGameSalesSummery, CommissionReport, SalesByDay } from 'src/app/common/table-header';
import { CommonProvider } from 'src/app/service/common';
import { LoaderService } from 'src/app/service/loader.service';
import { PermissionService } from 'src/app/service/permission.service';
import { SharedService } from 'src/app/service/shared.service';
import { formatDate } from '@angular/common';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss'
})
export class ReportsComponent implements OnInit, OnDestroy {
  @ViewChild('printSection', { static: false }) printSection: ElementRef;
  @ViewChild('selectStoreSwal', { static: false }) selectStoreSwal!: SwalComponent;
  swalOptions: SweetAlertOptions = { buttonsStyling: false };
  tableHeader: any = [];
  gameList: { id: string; value: string }[] = [];
  data: any = [];
  reportType = ReportType;
  dateRangeType = DateRangeType;
  selectedReportType = '';
  storeId = '';
  branchId = '';
  isBranchAll = false;
  isStoreAll = false;
  storeOrBranchId = '';
  isStoreId = false;
  isBranchId = false;
  forAddStoreId = '';
  forAddBranchId = '';
  action = Actions;
  storeList: any = [];
  branchList: any = [];
  private destroy$ = new Subject<void>();
  apiURL = APIUrls;
  selectedGameId: string | null = '';
  selectedDateValue = '';
  startDate = '';
  endDate = '';
  selectedBatch = '';
  BatchList: any = [];
  batchDate = '';
  dailyCloseOutDetail: any = '';
  storeDetail: any = '';
  userDetail: any = '';
  selectedBatchId = '%20';
  selectedBatchName = '';
  selectedStoreOrBranchBatchId = '';
  permissions = Permission;
  constructor(
    private commonProvider: CommonProvider,
    private loaderService: LoaderService,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private permissionService: PermissionService,
    private cdr: ChangeDetectorRef
  ) {

  }

  ngOnInit(): void {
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
        if (response) {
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
            this.callReport(this.selectedReportType);
          }
        }
      })
  }

  callReport(type: string, onSubmit: boolean = false) {

    if (type == this.reportType.SALESREPORT) {
      if (!onSubmit) {
        this.selectedReportType = this.reportType.SALESREPORT;
        this.tableHeader = [...SalesReport];
        this.getBatchListWithDateSelection();
      }
      this.salesReport()
    }

    if (type == this.reportType.SALESREPORTBYGAME) {
      if (!onSubmit) {
        this.selectedReportType = this.reportType.SALESREPORTBYGAME;
        this.tableHeader = [...SalesReportByGame];
        this.getGameListOnActiveOrReturn()
        this.getBatchListWithDateSelection();
      }
      this.salesReportByGameReport()
    }

    if (type == this.reportType.CURRENTSTOCKBYGAME) {
      if (!onSubmit) {
        this.selectedReportType = this.reportType.CURRENTSTOCKBYGAME;
        this.getGameList();
        this.tableHeader = [...CurrentStockByGameReport];
      }
      this.currentStockByGameReport()
    }

    if (type == this.reportType.ACTIVATEDPACKSBYGAME) {
      if (!onSubmit) {
        this.selectedReportType = this.reportType.ACTIVATEDPACKSBYGAME;
        this.getGameListOnActiveOrReturn()
        this.tableHeader = [...ActivePackbyGamesReport];
      }
      this.activePackbyGamesReport()
    }

    if (type == this.reportType.REORDERLEVELREPORT) {
      if (!onSubmit) {
        this.getGameList();
        this.selectedReportType = this.reportType.REORDERLEVELREPORT;
        this.tableHeader = [...ReorderLevelReport];
      }
      this.reorderLevelReport()
    }

    if (type == this.reportType.BANKDEPOSITEREPORT) {
      if (!onSubmit) {
        this.getGameList();
        this.selectedReportType = this.reportType.BANKDEPOSITEREPORT;
        this.tableHeader = [...BankDepositeReport];
      }
      this.bankDepositeReport()
    }

    if (type == this.reportType.RETURNTICKETREPORT) {
      if (!onSubmit) {
        this.selectedReportType = this.reportType.RETURNTICKETREPORT;
        this.getGameListOnActiveOrReturn()
        this.tableHeader = [...ReturnTicketReport];
      }
      this.returnTicketReport()
    }

    if (type == this.reportType.TICKETREPORT) {
      if (!onSubmit) {
        this.selectedReportType = this.reportType.TICKETREPORT;
        this.getGameListOnActiveOrReturn()
        this.tableHeader = [...TicketReport];
      }
      this.ticketReport()
    }

    if (type == this.reportType.DAILYSHIFT) {
      if (!onSubmit) {
        this.selectedReportType = this.reportType.DAILYSHIFT;
        this.getBatchList()
        this.tableHeader = [...DailyShiftReport];
      }
      this.dailyShiftReport()
      this.getDatShiftCloseoutDetail()
    }

    if (type == this.reportType.DETAILEDGAMESALESSUMMERY) {
      if (!onSubmit) {
        this.selectedReportType = this.reportType.DETAILEDGAMESALESSUMMERY;
        this.tableHeader = [...DetailedGameSalesSummery];
        this.getGameListOnActiveOrReturn()
        this.getBatchListWithDateSelection();
      }
      this.detailedGameSalesSummeryReport()
    }

    if (type == this.reportType.COMMISSIONREPORT) {
      if (!onSubmit) {
        this.selectedReportType = this.reportType.COMMISSIONREPORT;
        this.tableHeader = [...CommissionReport];
        this.getGameListOnActiveOrReturn()
        this.getBatchListWithDateSelection();
      }
      this.commissionReport()
    }

    if (type == this.reportType.SALESBYDAY) {
      if (!onSubmit) {
        this.selectedReportType = this.reportType.SALESBYDAY;
        this.tableHeader = [...SalesByDay];
        this.getBatchListWithDateSelection();
      }
      this.salesByDayReport()
    }
  }

  dailyShiftReport() {
    let obj = {
      reportType: 0,
      date: this.batchDate,
    }
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.loaderService.show();
    const id =  this.selectedStoreOrBranchBatchId ? this.selectedStoreOrBranchBatchId : this.storeOrBranchId;
    this.commonProvider.PostMethod(this.apiURL.getdatshiftReport + `${id}/${param2}`, obj).then((response: any) => {
      console.log('response daily shift =>', response)
      if (response.isSuccess && response.data.length > 0) {
        this.loaderService.hide();
        this.data = response.data;

      } else {
        this.loaderService.hide();
        this.data = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching dailyShiftReport:', err);
    });
  }

  currentStockByGameReport() {
    this.loaderService.show();
    let obj = {
      reportType: '',
      gameId: this.selectedGameId,
    }
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.PostMethod(this.apiURL.getCurrentStockByGameReport + `${this.storeOrBranchId}/${param2}`, obj).then((response: any) => {
      this.loaderService.hide();
      console.log('response currentStockByGameReport =>', response)
      if (response?.isSuccess && response.data) {
        this.data = response.data;
      } else {
        this.data = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching currentStockByGameReport:', err);
    });
  }

  reorderLevelReport() {
    this.loaderService.show();
    let obj = {
      reportType: '',
      gameId: this.selectedGameId,
    }
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.PostMethod(this.apiURL.getreOrderLevelReport + `${this.storeOrBranchId}/${param2}`, obj).then((response: any) => {
      console.log('response getreOrderLevelReport =>', response)
      if (response?.isSuccess && response.data) {
        this.data = response.data;
      } else {
        this.data = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching getreOrderLevelReport:', err);
    });
  }

  activePackbyGamesReport() {
    this.loaderService.show();
    let obj = {
      reportType: '',
      startDate: this.startDate,
      endDate: this.endDate,
      gameId: this.selectedGameId,
    }
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.PostMethod(this.apiURL.getActivePackbyGamesReport + `${this.storeOrBranchId}/${param2}`, obj).then((response: any) => {
      console.log('response ActivePackbyGamesReport =>', response)
      if (response?.isSuccess && response.data) {
        this.data = response.data;
      } else {
        this.data = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching ActivePackbyGamesReport:', err);
    });
  }

  bankDepositeReport() {
    this.loaderService.show();
    let obj = {
      reportType: '',
      startDate: this.startDate,
      endDate: this.endDate,
    }
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.PostMethod(this.apiURL.getBankDepositeReport + `${this.storeOrBranchId}/${param2}`, obj).then((response: any) => {
      console.log('response getBankDepositeReport =>', response)
      if (response?.isSuccess && response.data) {
        this.data = response.data;
      } else {
        this.data = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching getBankDepositeReport:', err);
    });
  }

  returnTicketReport() {
    this.loaderService.show();
    let obj = {
      gameId: this.selectedGameId,
      reportType: '',
      startDate: this.startDate,
      endDate: this.endDate,
    }
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.PostMethod(this.apiURL.getReturnPackbyGame + `${this.storeOrBranchId}/${param2}`, obj).then((response: any) => {
      console.log('response getReturnPackbyGame =>', response)
      if (response?.isSuccess && response.data) {
        this.data = response.data;
      } else {
        this.data = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching getReturnPackbyGame:', err);
    });
  }

  ticketReport() {
    this.loaderService.show();
    let obj = {
      gameId: this.selectedGameId,
      reportType: '',
      startDate: this.startDate,
      endDate: this.endDate,
    }
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.PostMethod(this.apiURL.getTicketReport + `${this.storeOrBranchId}/${param2}`, obj).then((response: any) => {
      console.log('response getTicketReport =>', response)
      if (response?.isSuccess && response.data) {
        this.data = response.data;
      } else {
        this.data = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching getTicketReport:', err);
    });
  }

  salesReport() {
    let obj = {
      startDate: this.batchDate ? this.batchDate : this.startDate,
      endDate: this.batchDate ? this.batchDate : this.endDate,
      reportType: 0
    }
    this.loaderService.show();
    const storeOrBranchId = this.selectedStoreOrBranchBatchId ? this.selectedStoreOrBranchBatchId : this.storeOrBranchId;

    this.commonProvider.PostMethod(this.apiURL.getSalesReport + `${this.selectedBatchId}/` + `${storeOrBranchId}`, obj).then((response: any) => {
      console.log('response salesReport =>', response)
      if (response?.isSuccess && response.data) {
        this.data = response.data;
      } else {
        this.data = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching salesReport:', err);
    });
  }

  salesReportByGameReport() {
    this.loaderService.show();
    let obj = {
      startDate: this.batchDate ? this.batchDate : this.startDate,
      endDate: this.batchDate ? this.batchDate : this.endDate,
      reportType: 0,
      gameId: this.selectedGameId,
    }

    const storeOrBranchId = this.selectedStoreOrBranchBatchId ? this.selectedStoreOrBranchBatchId : this.storeOrBranchId;

    this.commonProvider.PostMethod(this.apiURL.getSalesReportByGame + `${this.selectedBatchId}/` + `${storeOrBranchId}`, obj).then((response: any) => {
      console.log('response salesReportByGameReport =>', response)
      if (response?.isSuccess && response.data) {
        this.data = response.data;
      } else {
        this.data = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching salesReportByGameReport:', err);
    });
  }

  detailedGameSalesSummeryReport() {
    this.loaderService.show();
    let obj = {
      startDate: this.batchDate ? this.batchDate : this.startDate,
      endDate: this.batchDate ? this.batchDate : this.endDate,
      reportType: 0,
      gameId: this.selectedGameId,
    }

    const storeOrBranchId = this.selectedStoreOrBranchBatchId ? this.selectedStoreOrBranchBatchId : this.storeOrBranchId;

    this.commonProvider.PostMethod(this.apiURL.getDetailedGameSalesSummary + `${this.selectedBatchId}/` + `${storeOrBranchId}`, obj).then((response: any) => {
      console.log('response DetailedGameSalesSummary =>', response)
      if (response?.isSuccess && response.data) {
        this.data = response.data;
      } else {
        this.data = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching DetailedGameSalesSummary:', err);
    });
  }

  commissionReport() {
    this.loaderService.show();
    let obj = {
      startDate: this.batchDate,
      endDate: this.batchDate,
      reportType: 0,
      gameId: this.selectedGameId,
    }

    const storeOrBranchId = this.selectedStoreOrBranchBatchId ? this.selectedStoreOrBranchBatchId : this.storeOrBranchId;

    this.commonProvider.PostMethod(this.apiURL.getCommission + `${this.selectedBatchId}/` + `${storeOrBranchId}`, obj).then((response: any) => {
      console.log('response getCommission =>', response)
      if (response?.isSuccess && response.data) {
        this.data = response.data;
      } else {
        this.data = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching getCommission:', err);
    });
  }

  salesByDayReport() {
    this.loaderService.show();
    let obj = {
      startDate: this.batchDate,
      endDate: this.batchDate,
      reportType: 0,
    }

    const storeOrBranchId = this.selectedStoreOrBranchBatchId ? this.selectedStoreOrBranchBatchId : this.storeOrBranchId;

    this.commonProvider.PostMethod(this.apiURL.getdatshiftcloseoutdetail + `${this.selectedBatchId}/` + `${storeOrBranchId}`, obj).then((response: any) => {
      console.log('response salesByDayReport =>', response)
      if (response?.isSuccess && response.data) {
        this.data = response.data;
        this.dailyCloseOutDetail = response.data[0];
      } else {
        this.data = [];
      }
      this.cdr.detectChanges();
      this.loaderService.hide();
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching salesByDayReport:', err);
    });
  }

  getGameList() {
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.GetMethod(this.apiURL.reportGames + `${this.storeOrBranchId}/${param2}`, null).then((response: any) => {
      console.log('game list=>', response);
      if (response?.isSuccess && response.data) {
        this.gameList = response.data;
      } else {
        this.gameList = [];
      }

      this.cdr.detectChanges();
    }).catch((err: any) => {
      console.error('Error fetching Games:', err);
    });
  }

  getGameListOnActiveOrReturn() {
    let url;
    switch (this.selectedReportType) {
      case this.reportType.ACTIVATEDPACKSBYGAME:
        url = this.apiURL.getGamesByActivePackReport;
        break;
      case this.reportType.RETURNTICKETREPORT:
        url = this.apiURL.getGamesByReturnDateReport;
        break;
      case this.reportType.SALESREPORTBYGAME:
        url = this.apiURL.getGamesByDate;
        break;
      case this.reportType.TICKETREPORT:
        url = this.apiURL.getGamesByDate;
        break;
      case this.reportType.DETAILEDGAMESALESSUMMERY:
        url = this.apiURL.getGamesByDate;
        break;
      case this.reportType.COMMISSIONREPORT:
        url = this.apiURL.getGamesByDate;
        break;
      default:
        url = '';
    }

    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.PostMethod(url + `${this.storeOrBranchId}/${param2}`, {
      "startDate": this.startDate,
      "endDate": this.endDate,
      "reportType": ''
    }).then((response: any) => {
      console.log('game list=>', response);
      if (response?.isSuccess && response.data) {
        this.gameList = response.data;
      } else {
        this.gameList = [];
      }
      this.cdr.detectChanges();
    }).catch((err: any) => {
      console.error('Error fetching Games:', err);
    });
  }

  onSubmit() {
    this.callReport(this.selectedReportType, true);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onExport() {
    console.log('this.selectedReportType', this.selectedReportType)

    if (this.selectedReportType == this.reportType.SALESREPORT) {
      this.exportSalesReport()
    }
    if (this.selectedReportType == this.reportType.REORDERLEVELREPORT) {
      this.exportreOrderLevelReport()
    }
    if (this.selectedReportType == this.reportType.ACTIVATEDPACKSBYGAME) {
      this.exportActivePackbyGamesReport()
    }
    if (this.selectedReportType == this.reportType.CURRENTSTOCKBYGAME) {
      this.exportCurrentStockByGameReport()
    }
    if (this.selectedReportType == this.reportType.BANKDEPOSITEREPORT) {
      this.exportBankDepositeReport()
    }
    if (this.selectedReportType == this.reportType.RETURNTICKETREPORT) {
      this.exportReturnPackbyGameReport()
    }
    if (this.selectedReportType == this.reportType.TICKETREPORT) {
      this.exportTicketReport()
    }
    if (this.selectedReportType == this.reportType.DAILYSHIFT) {
      this.exportDailyShiftReport()
    }
    if (this.selectedReportType == this.reportType.SALESREPORTBYGAME) {
      this.exportSalesReportByGameReport()
    }
    if (this.selectedReportType == this.reportType.DETAILEDGAMESALESSUMMERY) {
      this.exportDetailedGameSalesSummeryReport()
    }
    if (this.selectedReportType == this.reportType.COMMISSIONREPORT) {
      this.exportCommissionReport()
    }
    if (this.selectedReportType == this.reportType.SALESBYDAY) {
      this.exportSalesByDayReport()
    }
  }

  exportCurrentStockByGameReport() {
    this.loaderService.show();

    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');

    const obj = {
      reportType: this.action.EXCEL,
      gameId: this.selectedGameId,
    };

    const url = this.apiURL.exportCurrentStockByGameReport + `${this.storeOrBranchId}/${param2}`;

    this.commonProvider.PostBlobMethod(url, obj).then((response: Blob) => {
      const blob = new Blob([response], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const date = new Date();
      const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`;
      const reportType = this.selectedReportType.replace(/\s+/g, '-');
      const fileName = `${reportType}_${formattedDate}.xlsx`;

      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;
      link.click();

      window.URL.revokeObjectURL(link.href);
      this.loaderService.hide();
      this.toastr.success('Exported Successfully');
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error exportCurrentStockByGameReport:', err);
      this.toastr.error('Something went wrong');
    }).finally(() => {
      this.loaderService.hide();
    });
  }

  exportreOrderLevelReport() {
    this.loaderService.show();

    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    const obj = {
      reportType: this.action.EXCEL,
      gameId: this.selectedGameId,
    };

    const url = this.apiURL.exportreOrderLevelReport + `${this.storeOrBranchId}/${param2}`;

    this.commonProvider.PostBlobMethod(url, obj).then((response: Blob) => {
      const blob = new Blob([response], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const date = new Date();
      const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`;
      const reportType = this.selectedReportType.replace(/\s+/g, '-');
      const fileName = `${reportType}_${formattedDate}.xlsx`;

      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;
      link.click();

      window.URL.revokeObjectURL(link.href);
      this.loaderService.hide();
      this.toastr.success('Exported Successfully');
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error exportreOrderLevelReport:', err);
      this.toastr.error('Something went wrong');
    }).finally(() => {
      this.loaderService.hide();
    });
  }

  exportActivePackbyGamesReport() {
    this.loaderService.show();

    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');

    const obj = {
      reportType: this.action.EXCEL,
      gameId: this.selectedGameId,
    };

    const url = this.apiURL.exportActivePackbyGamesReport + `${this.storeOrBranchId}/${param2}`;

    this.commonProvider.PostBlobMethod(url, obj).then((response: Blob) => {
      const blob = new Blob([response], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const date = new Date();
      const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`;
      const reportType = this.selectedReportType.replace(/\s+/g, '-');
      const fileName = `${reportType}_${formattedDate}.xlsx`;

      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;
      link.click();

      window.URL.revokeObjectURL(link.href);
      this.loaderService.hide();
      this.toastr.success('Exported Successfully');
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error exportActivePackbyGamesReport:', err);
      this.toastr.error('Something went wrong');
    }).finally(() => {
      this.loaderService.hide();
    });
  }

  exportBankDepositeReport() {
    this.loaderService.show();

    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');

    const obj = {
      reportType: this.action.EXCEL,
      startDate: this.startDate,
      endDate: this.endDate
    };

    const url = this.apiURL.exportBankDepositeReport + `${this.storeOrBranchId}/${param2}`;

    this.commonProvider.PostBlobMethod(url, obj).then((response: Blob) => {
      const blob = new Blob([response], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const date = new Date();
      const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`;
      const reportType = this.selectedReportType.replace(/\s+/g, '-');
      const fileName = `${reportType}_${formattedDate}.xlsx`;

      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;
      link.click();

      window.URL.revokeObjectURL(link.href);
      this.loaderService.hide();
      this.toastr.success('Exported Successfully');
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error exportActivePackbyGamesReport:', err);
      this.toastr.error('Something went wrong');
    }).finally(() => {
      this.loaderService.hide();
    });
  }

  exportReturnPackbyGameReport() {
    this.loaderService.show();

    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    const obj = {
      reportType: this.action.EXCEL,
      gameId: this.selectedGameId,
      startDate: this.startDate,
      endDate: this.endDate,
    };

    const url = this.apiURL.exportReturnPackbyGameReport + `${this.storeOrBranchId}/${param2}`;

    this.commonProvider.PostBlobMethod(url, obj).then((response: Blob) => {
      const blob = new Blob([response], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const date = new Date();
      const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`;
      const reportType = this.selectedReportType.replace(/\s+/g, '-');
      const fileName = `${reportType}_${formattedDate}.xlsx`;

      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;
      link.click();

      window.URL.revokeObjectURL(link.href);
      this.loaderService.hide();
      this.toastr.success('Exported Successfully');
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error exportReturnPackbyGameReport:', err);
      this.toastr.error('Something went wrong');
    }).finally(() => {
      this.loaderService.hide();
    });
  }

  exportTicketReport() {
    this.loaderService.show();

    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    const obj = {
      reportType: this.action.EXCEL,
      gameId: this.selectedGameId,
      startDate: this.startDate,
      endDate: this.endDate,
    };

    const url = this.apiURL.exportTicketReport + `${this.storeOrBranchId}/${param2}`;

    this.commonProvider.PostBlobMethod(url, obj).then((response: Blob) => {
      const blob = new Blob([response], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const date = new Date();
      const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`;
      const reportType = this.selectedReportType.replace(/\s+/g, '-');
      const fileName = `${reportType}_${formattedDate}.xlsx`;

      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;
      link.click();

      window.URL.revokeObjectURL(link.href);
      this.loaderService.hide();
      this.toastr.success('Exported Successfully');
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error exportTicketReport:', err);
      this.toastr.error('Something went wrong');
    }).finally(() => {
      this.loaderService.hide();
    });
  }

  exportDailyShiftReport() {
    this.loaderService.show();

    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    const obj = {
      reportType: this.action.EXCEL,
      date: this.batchDate,
    };

    const url = this.apiURL.exportDatshiftReport + `${this.storeOrBranchId}/${param2}`;

    this.commonProvider.PostBlobMethod(url, obj).then((response: Blob) => {
      const blob = new Blob([response], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const date = new Date();
      const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`;
      const reportType = this.selectedReportType.replace(/\s+/g, '-');
      const fileName = `${reportType}_${formattedDate}.xlsx`;

      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;
      link.click();

      window.URL.revokeObjectURL(link.href);
      this.loaderService.hide();
      this.toastr.success('Exported Successfully');
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error exportDatshiftReport:', err);
      this.toastr.error('Something went wrong');
    }).finally(() => {
      this.loaderService.hide();
    });
  }

  exportSalesReport() {
    this.loaderService.show();

    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    const obj = {
      reportType: this.action.EXCEL,
      startDate: this.batchDate,
      endDate: this.batchDate,
    };

    const storeOrBranchId = this.selectedStoreOrBranchBatchId ? this.selectedStoreOrBranchBatchId : this.storeOrBranchId;

    const url = this.apiURL.exportSalesReport + `${this.selectedBatchId}/` + `${storeOrBranchId}`;

    this.commonProvider.PostBlobMethod(url, obj).then((response: Blob) => {
      const blob = new Blob([response], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const date = new Date();
      const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`;
      const reportType = this.selectedReportType.replace(/\s+/g, '-');
      const fileName = `${reportType}_${formattedDate}.xlsx`;

      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;
      link.click();

      window.URL.revokeObjectURL(link.href);
      this.loaderService.hide();
      this.toastr.success('Exported Successfully');
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error exportSalesReport:', err);
      this.toastr.error('Something went wrong');
    }).finally(() => {
      this.loaderService.hide();
    });
  }

  exportSalesReportByGameReport() {
    this.loaderService.show();

    const storeOrBranchId = this.selectedStoreOrBranchBatchId ? this.selectedStoreOrBranchBatchId : this.storeOrBranchId;
    const obj = {
      reportType: this.action.EXCEL,
      startDate: this.batchDate,
      endDate: this.batchDate,
      gameId: this.selectedGameId
    };

    const url = this.apiURL.exportSalesReportByGame + `${this.selectedBatchId}/` + `${storeOrBranchId}`;

    this.commonProvider.PostBlobMethod(url, obj).then((response: Blob) => {
      const blob = new Blob([response], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const date = new Date();
      const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`;
      const reportType = this.selectedReportType.replace(/\s+/g, '-');
      const fileName = `${reportType}_${formattedDate}.xlsx`;

      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;
      link.click();

      window.URL.revokeObjectURL(link.href);
      this.loaderService.hide();
      this.toastr.success('Exported Successfully');
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error exportSalesReportByGame:', err);
      this.toastr.error('Something went wrong');
    }).finally(() => {
      this.loaderService.hide();
    });
  }

  exportDetailedGameSalesSummeryReport() {
    this.loaderService.show();

    const storeOrBranchId = this.selectedStoreOrBranchBatchId ? this.selectedStoreOrBranchBatchId : this.storeOrBranchId;
    const obj = {
      reportType: this.action.EXCEL,
      startDate: this.batchDate,
      endDate: this.batchDate,
      gameId: this.selectedGameId
    };

    const url = this.apiURL.exportDetailedGameSalesSummary + `${this.selectedBatchId}/` + `${storeOrBranchId}`;

    this.commonProvider.PostBlobMethod(url, obj).then((response: Blob) => {
      const blob = new Blob([response], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const date = new Date();
      const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`;
      const reportType = this.selectedReportType.replace(/\s+/g, '-');
      const fileName = `${reportType}_${formattedDate}.xlsx`;

      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;
      link.click();

      window.URL.revokeObjectURL(link.href);
      this.loaderService.hide();
      this.toastr.success('Exported Successfully');
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error exportDetailedGameSalesSummary:', err);
      this.toastr.error('Something went wrong');
    }).finally(() => {
      this.loaderService.hide();
    });
  }

  exportCommissionReport() {
    this.loaderService.show();

    const storeOrBranchId = this.selectedStoreOrBranchBatchId ? this.selectedStoreOrBranchBatchId : this.storeOrBranchId;
    const obj = {
      reportType: this.action.EXCEL,
      startDate: this.batchDate,
      endDate: this.batchDate,
      gameId: this.selectedGameId
    };

    const url = this.apiURL.exportCommission + `${this.selectedBatchId}/` + `${storeOrBranchId}`;

    this.commonProvider.PostBlobMethod(url, obj).then((response: Blob) => {
      const blob = new Blob([response], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const date = new Date();
      const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`;
      const reportType = this.selectedReportType.replace(/\s+/g, '-');
      const fileName = `${reportType}_${formattedDate}.xlsx`;

      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;
      link.click();

      window.URL.revokeObjectURL(link.href);
      this.loaderService.hide();
      this.toastr.success('Exported Successfully');
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error exportCommission:', err);
      this.toastr.error('Something went wrong');
    }).finally(() => {
      this.loaderService.hide();
    });
  }

  exportSalesByDayReport() {
    this.loaderService.show();

    const storeOrBranchId = this.selectedStoreOrBranchBatchId ? this.selectedStoreOrBranchBatchId : this.storeOrBranchId;
    const obj = {
      reportType: this.action.EXCEL,
      startDate: this.batchDate,
      endDate: this.batchDate,
      gameId: this.selectedGameId
    };

    const url = this.apiURL.exportDatshiftcloseoutdetail + `${this.selectedBatchId}/` + `${storeOrBranchId}`;

    this.commonProvider.PostBlobMethod(url, obj).then((response: Blob) => {
      const blob = new Blob([response], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const date = new Date();
      const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}-${date.getFullYear()}`;
      const reportType = this.selectedReportType.replace(/\s+/g, '-');
      const fileName = `${reportType}_${formattedDate}.xlsx`;

      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;
      link.click();

      window.URL.revokeObjectURL(link.href);
      this.loaderService.hide();
      this.toastr.success('Exported Successfully');
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error exportCommission:', err);
      this.toastr.error('Something went wrong');
    }).finally(() => {
      this.loaderService.hide();
    });
  }
  onGameChange(event: any) {
    this.selectedGameId = (event.target as HTMLInputElement).value;
  }

  onDateChange(event: any) {
    this.selectedDateValue = (event.target as HTMLInputElement).value;
    const today = new Date();
    console.log('this.selectedDateValue', this.selectedDateValue)
    switch (this.selectedDateValue) {
      case this.dateRangeType.ALLTIME:
        this.startDate = '';
        this.endDate = '';
        break;

      case this.dateRangeType.TODAY:
        this.startDate = formatDate(today, 'yyyy-MM-dd', 'en-US');
        this.endDate = formatDate(today, 'yyyy-MM-dd', 'en-US');
        break;

      case this.dateRangeType.YESTERDAY:
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        this.startDate = formatDate(yesterday, 'yyyy-MM-dd', 'en-US');
        this.endDate = formatDate(yesterday, 'yyyy-MM-dd', 'en-US');
        break;

      case this.dateRangeType.CURRENTWEEK:
        const currentWeekStart = new Date(today);
        const currentWeekEnd = new Date(today);
        currentWeekStart.setDate(today.getDate() - today.getDay());
        currentWeekEnd.setDate(currentWeekStart.getDate() + 6);
        this.startDate = formatDate(currentWeekStart, 'yyyy-MM-dd', 'en-US');
        this.endDate = formatDate(currentWeekEnd, 'yyyy-MM-dd', 'en-US');
        break;

      case this.dateRangeType.LASTWEEK:
        const lastWeekStart = new Date(today);
        lastWeekStart.setDate(today.getDate() - today.getDay() - 7);
        const lastWeekEnd = new Date(lastWeekStart);
        lastWeekEnd.setDate(lastWeekStart.getDate() + 6);
        this.startDate = formatDate(lastWeekStart, 'yyyy-MM-dd', 'en-US');
        this.endDate = formatDate(lastWeekEnd, 'yyyy-MM-dd', 'en-US');
        break;

      case this.dateRangeType.CURRENTMONTH:
        const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        const currentMonthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        this.startDate = formatDate(currentMonthStart, 'yyyy-MM-dd', 'en-US');
        this.endDate = formatDate(currentMonthEnd, 'yyyy-MM-dd', 'en-US');
        break;

      case this.dateRangeType.LASTMONTH:
        const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
        this.startDate = formatDate(lastMonthStart, 'yyyy-MM-dd', 'en-US');
        this.endDate = formatDate(lastMonthEnd, 'yyyy-MM-dd', 'en-US');
        break;

      case this.dateRangeType.CURRENTQUARTER:
        const quarter = Math.floor(today.getMonth() / 3);
        const quarterStart = new Date(today.getFullYear(), quarter * 3, 1);
        const quarterEnd = new Date(today.getFullYear(), quarter * 3 + 3, 0);
        this.startDate = formatDate(quarterStart, 'yyyy-MM-dd', 'en-US');
        this.endDate = formatDate(quarterEnd, 'yyyy-MM-dd', 'en-US');
        break;

      case this.dateRangeType.LASTQUARTER:
        let lastQuarter = Math.floor(today.getMonth() / 3) - 1;
        let year = today.getFullYear();
        if (lastQuarter < 0) {
          lastQuarter = 3;
          year--;
        }
        const lastQuarterStart = new Date(year, lastQuarter * 3, 1);
        const lastQuarterEnd = new Date(year, lastQuarter * 3 + 3, 0);
        this.startDate = formatDate(lastQuarterStart, 'yyyy-MM-dd', 'en-US');
        this.endDate = formatDate(lastQuarterEnd, 'yyyy-MM-dd', 'en-US');
        break;

      case this.dateRangeType.CURRENTYEAR:
        const currentYearStart = new Date(today.getFullYear(), 0, 1);
        const currentYearEnd = new Date(today.getFullYear(), 11, 31);
        this.startDate = formatDate(currentYearStart, 'yyyy-MM-dd', 'en-US');
        this.endDate = formatDate(currentYearEnd, 'yyyy-MM-dd', 'en-US');
        break;

      case this.dateRangeType.LASTYEAR:
        const lastYearStart = new Date(today.getFullYear() - 1, 0, 1);
        const lastYearEnd = new Date(today.getFullYear() - 1, 11, 31);
        this.startDate = formatDate(lastYearStart, 'yyyy-MM-dd', 'en-US');
        this.endDate = formatDate(lastYearEnd, 'yyyy-MM-dd', 'en-US');
        break;

      case this.dateRangeType.CUSTOMDATE:
        console.log('dsd', this.startDate, this.endDate)
        this.startDate = '';
        this.endDate = '';
        break;

      default:
    }
    // this.batchDate = '';
    // this.selectedBatchId = '%20'
    // this.selectedBatchName = ''
    // this.selectedStoreOrBranchBatchId = ''
    // this.selectedGameId = '';

    if (this.selectedReportType == this.reportType.SALESREPORT
      || this.selectedReportType == this.reportType.DETAILEDGAMESALESSUMMERY
      || this.selectedReportType == this.reportType.COMMISSIONREPORT
      || this.selectedReportType == this.reportType.SALESBYDAY
      || this.selectedReportType == this.reportType.SALESREPORTBYGAME) {
      this.getBatchListWithDateSelection()
    }
    if (this.selectedReportType == this.reportType.SALESREPORTBYGAME
      || this.selectedReportType == this.reportType.DETAILEDGAMESALESSUMMERY
      || this.selectedReportType == this.reportType.COMMISSIONREPORT
      || this.selectedReportType == this.reportType.ACTIVATEDPACKSBYGAME
      || this.selectedReportType == this.reportType.RETURNTICKETREPORT) {
      this.getGameListOnActiveOrReturn();
    }
  }

  getBatchList() {
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.GetMethod(this.apiURL.getBatchList + `${this.storeOrBranchId}/${param2}`, null).then((response: any) => {
      console.log('Batch list=>', response);
      if (response?.isSuccess && response.data) {
        this.BatchList = response.data;
      } else {
        this.BatchList = [];
      }

      if (this.selectedReportType == this.reportType.DAILYSHIFT && this.BatchList.length > 0) {
        this.selectedBatch = this.BatchList[0].value;
        this.onBatchChange({ target: { value: this.selectedBatch } });
      }
      this.cdr.detectChanges();
    }).catch((err: any) => {
      console.error('Error fetching Batchs:', err);
    });
  }

  getBatchListWithDateSelection() {
    if (!this.selectedBatch) {
      //  || this.selectedBatchId == '%20'
      let obj = {
        startDate: this.startDate,
        endDate: this.endDate,
        reportType: 0
      }
      const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
      this.commonProvider.PostMethod(this.apiURL.getBatchListWithDateSelection + `${this.storeOrBranchId}/${param2}`, obj).then((response: any) => {
        console.log('Batch list=>', response);
        if (response?.isSuccess && response.data) {
          this.BatchList = response.data;

          if (this.selectedReportType == this.reportType.SALESREPORT || this.selectedReportType == this.reportType.SALESREPORTBYGAME || this.selectedReportType == this.reportType.DETAILEDGAMESALESSUMMERY || this.selectedReportType == this.reportType.SALESBYDAY || this.selectedReportType == this.reportType.COMMISSIONREPORT) {
            if (this.BatchList.length > 0) {
              this.selectedBatch = this.BatchList[0].value;
            }
            this.onBatchChange({ target: { value: this.selectedBatch } });
          }
        } else {
          this.BatchList = [];
        }
        this.cdr.detectChanges();
      }).catch((err: any) => {
        console.error('Error fetching Batchs:', err);
      });
    }
  }

  onBatchChange(event: any, doChange: boolean = true) {
    const value = (event.target as HTMLInputElement).value;
    this.selectedBatch = value;
    console.log('Selected batch:', value);

    // Extract date in format DD-MM-YYYY
    const dateMatch = value.match(/\[(\d{2})-(\d{2})-(\d{4})\]/);
    if (dateMatch) {
      const [_, day, month, year] = dateMatch;
      this.batchDate = `${year}-${month}-${day}`; // Format: YYYY-MM-DD
    } else {
      this.batchDate = '';
    }

    // Extract selectedBatchId (number before first " - ")
    const batchIdMatch = value.match(/^(\d+)\s*-/);
    this.selectedBatchId = batchIdMatch ? batchIdMatch[1] : '%20';

    // Extract selectedBatchName (text between first " - " and last "(")
    const nameMatch = value.match(/-\s*(.+?)\(\d+\)/);
    this.selectedBatchName = nameMatch ? nameMatch[1].trim() : 'All';

    // Extract selectedStoreOrBranchBatchId (number inside parentheses before date)
    const storeBatchIdMatch = value.match(/\((\d+)\)/);
    this.selectedStoreOrBranchBatchId = storeBatchIdMatch ? storeBatchIdMatch[1] : '';

    console.log('Extracted batch date:', this.batchDate);
    console.log('Selected batch id:', this.selectedBatchId);
    console.log('Selected batch name:', this.selectedBatchName);
    console.log('Selected store/branch batch id:', this.selectedStoreOrBranchBatchId);

    if (this.selectedReportType == this.reportType.DAILYSHIFT) {
      this.getUserDetail()
      this.getStoreDetail()
      this.dailyShiftReport()
      this.getDatShiftCloseoutDetail()
    }
    console.log(doChange, 'doChange')
    if (doChange && this.selectedReportType == this.reportType.SALESREPORT) {
      this.salesReport()
    }

    // if (this.selectedReportType == this.reportType.SALESREPORTBYGAME) {
    //   this.salesReportByGameReport()
    // }
  }

  getDatShiftCloseoutDetail() {
    let obj =
    {
      startDate: this.batchDate,
      endDate: this.batchDate,
      reportType: 0
    }
    //   const batchId = this.selectedBatchId ? this.selectedBatchId : '%20';
    const storeOrBranchId = this.selectedStoreOrBranchBatchId ? this.selectedStoreOrBranchBatchId : this.storeOrBranchId;

    // this.commonProvider.PostMethod(this.apiURL.getdatshiftcloseoutdetail + `${batchId}/${storeOrBranchId}`, obj).then((response: any) => {

    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.PostMethod(this.apiURL.getdatshiftcloseoutdetail + `${this.selectedBatchId}/${storeOrBranchId}`, obj).then((response: any) => {
      console.log('getdatshiftcloseoutdetail list=>', response);
      if (response?.isSuccess && response.data) {
        this.dailyCloseOutDetail = response.data[0];
        console.log(this.dailyCloseOutDetail, 'this.dailyCloseOutDetail')
      }
    }).catch((err: any) => {
      console.error('Error fetching getdatshiftcloseoutdetail:', err);
    });
  }

  getUserDetail() {
    const user = JSON.parse(localStorage.getItem('details') || '')

    console.log('user => ', user, user.email)
    this.commonProvider.GetMethod(this.apiURL.getUserDetail + `${user.email}`, null).then((response: any) => {
      console.log('userDetail list=>', response);
      if (response?.isSuccess && response.data) {
        this.userDetail = response.data;
      } else {
      }

      this.cdr.detectChanges();
    }).catch((err: any) => {
      console.error('Error fetching userDetail:', err);
    });
  }

  getStoreDetail() {
    this.commonProvider.GetMethod(this.apiURL.getStoreDetail + `${this.selectedStoreOrBranchBatchId}`, null).then((response: any) => {
      console.log('storeDetail list=>', response);
      if (response?.isSuccess && response.data) {
        this.storeDetail = response.data;
      } else {
      }

      this.cdr.detectChanges();
    }).catch((err: any) => {
      console.error('Error fetching storeDetail:', err);
    });
  }

  trackByGameId(index: number, game: any): string {
    return game.id;
  }

  trackByBatchValue(index: number, batch: any): string {
    return batch.value;
  }

  printDiv() {
    const printElement = document.getElementById('printSection');
    if (!printElement) return;
  
    // Create a hidden iframe
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = 'none';
    iframe.style.opacity = '0';
    
    document.body.appendChild(iframe);
  
    iframe.onload = () => {
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!iframeDoc) return;
  
      // Clone the element
      const clone = printElement.cloneNode(true);
      iframeDoc.body.appendChild(clone);
  
      // // Add basic print styles
      // const printStyles = `
      //   body { margin: 0; padding: 0; }
      //   .card-body { padding: 2rem !important; }
      //   table { width: 100%; border-collapse: collapse; }
      //   th, td { border: 1px solid #ddd; padding: 8px; }
      //   .text-primary { color: #007bff !important; }
      //   .report-info-head h3 { margin-bottom: 20px; }
      //   .report-info-text { margin-left: 30px; }
      //   .final-total-p { font-weight: bold; font-size: 1.1em; }
      // `;
  
      // const styleElement = document.createElement('style');
      // styleElement.textContent = printStyles;
      // iframeDoc.head.appendChild(styleElement);
  
      // Copy all parent document styles
      Array.from(document.styleSheets).forEach(styleSheet => {
        try {
          if (styleSheet.cssRules) {
            const style = document.createElement('style');
            Array.from(styleSheet.cssRules).forEach(rule => {
              style.appendChild(document.createTextNode(rule.cssText));
            });
            iframeDoc.head.appendChild(style);
          }
        } catch (e) {
          console.log('Could not copy styles from ', styleSheet.href);
        }
      });
  
      // Trigger print
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        document.body.removeChild(iframe);
      }, 500);
    };
  }
}
