import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ModalConfig, ModalComponent } from '../../_metronic/partials';
import { SiteRoutes } from 'src/app/common/site-route';
import { Subject, takeUntil } from 'rxjs';
import { CommonProvider } from 'src/app/service/common';
import { SharedService } from 'src/app/service/shared.service';
import { APIUrls } from 'src/app/common/end-point';
import { LoaderService } from 'src/app/service/loader.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit ,OnDestroy {
  modalConfig: ModalConfig = {
    modalTitle: 'Modal title',
    dismissButtonLabel: 'Submit',
    closeButtonLabel: 'Cancel'
  };
  siteRoutes = SiteRoutes;
  cardData = [
    { title: 'Got new stock of tickets?', content: `Let's insert in system to keep tracking all things!`, buttonName:'Update Inventory', image:'ticket.png',navigateTo : this.siteRoutes.inventory },
    { title: 'Box is empty?', content: 'Fill the box with new ticket pack. Make it active!', buttonName:'Active Ticket', image:'box.png',navigateTo : this.siteRoutes.activePacks },
    { title: `Your today's shift is over?`, content: `Let's complete today's task in few clicks!`, buttonName:'Close Shift', image:'schedule.png',navigateTo : this.siteRoutes.closeOut },
    { title: 'Want to see report?', content: 'Check reports of close shift, sales and tickets as per days, months or years', buttonName:'Reports', image:'newspaper.png' ,navigateTo :  this.siteRoutes.reports}
  ];
    private destroy$ = new Subject<void>();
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
    apiURL = APIUrls;
    dashboardData:any=[]; 

    view: [number, number] = [700, 400];

    // Options
    showLegend = true;
    showXAxis = true;
    showYAxis = true;
    gradient = false;
    showXAxisLabel = true;
    xAxisLabel = 'Year';
    showYAxisLabel = true;
    yAxisLabel = 'Revenue';
    autoScale = true;
    lineChartData:any=[];
  @ViewChild('modal') private modalComponent: ModalComponent;
  constructor(
      private commonProvider: CommonProvider,
      private sharedService: SharedService,
       private loaderService: LoaderService,
       private cdr: ChangeDetectorRef
    ) {}

  setChartView(): void {
      const width = window.innerWidth * 0.70; // 95% of screen width
      const height = 400; // Or adjust dynamically if needed
      this.view = [width, height];
  } 
  
  ngOnInit(): void {
     this.setChartView();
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
          
          if(this.storeOrBranchId){
            this.getDashboardData();
            this.getDashboardChartData();
          }
        }
      })
    
  }

  getDashboardData(){
    // this.loaderService.show();
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    console.log('param2 =>',param2);
    console.log('this.storeOrBranchId =>',this.storeOrBranchId);
    
    this.commonProvider.GetMethod(this.apiURL.getDashboardData + `${this.storeOrBranchId}/${param2}`, null).then((response: any) => {
      if (response.data && response.isSuccess) {
        this.loaderService.hide();
        this.dashboardData = response.data;
        this.cdr.detectChanges();
      } else {
        this.loaderService.hide();
      }
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching getActiveStoreListForBranch:', err);
    });
  }

  getDashboardChartData(){
    // this.loaderService.show();
    const param2 = this.isStoreAll ? 0 : (this.isBranchAll ? 1 : '%20');
    this.commonProvider.GetMethod(this.apiURL.getDashboardChartData + `${this.storeOrBranchId}/${param2}`, null).then((response: any) => {
      if (response.data && response.isSuccess) {
        this.loaderService.hide();
        this.lineChartData = response.data;
        this.cdr.detectChanges();
      } else {
        this.loaderService.hide();
      }
    }).catch((err: any) => {
      this.loaderService.hide();
      console.error('Error fetching dashboard data:', err);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
 
}
