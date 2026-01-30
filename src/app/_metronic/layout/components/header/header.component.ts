import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationCancel, NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { LayoutService } from '../../core/layout.service';
import { MenuComponent } from '../../../kt/components';
import { ILayout, LayoutType } from '../../core/configs/config';
import { FormBuilder, FormGroup } from '@angular/forms';
import { APIUrls } from 'src/app/common/end-point';
import { Roles } from 'src/app/common/constant';
import { LayoutInitService } from '../../core/layout-init.service';
import { CommonProvider } from 'src/app/service/common';
import { SharedService } from 'src/app/service/shared.service';
import { StoreService } from 'src/app/service/store.service';
import { BranchService } from 'src/app/service/branch.service';
import { PermissionService } from 'src/app/service/permission.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit, OnDestroy {
  private unsubscribe: Subscription[] = [];
  // Public props
  currentLayoutType: LayoutType | null;

  appHeaderDisplay: boolean;
  appHeaderDefaultFixedDesktop: boolean;
  appHeaderDefaultFixedMobile: boolean;

  appHeaderDefaultContainer: 'fixed' | 'fluid';
  headerContainerCssClass: string = '';
  appHeaderDefaultContainerClass: string = '';

  appHeaderDefaultStacked: boolean;

  // view
  appSidebarDefaultCollapseDesktopEnabled: boolean;
  appSidebarDisplay: boolean;
  appHeaderDefaultContent: string = '';
  appHeaderDefaulMenuDisplay: boolean;
  appPageTitleDisplay: boolean;
  form:FormGroup;
  storeList:any=[];
  branchList:any=[];
  isBranch=false;
  apiURL = APIUrls;
  role=Roles;
  isStoreId :any;
  constructor(
    private router: Router,
    private layout: LayoutService, 
    private layoutInit: LayoutInitService,
    private fb :FormBuilder,
    private commonProvider: CommonProvider,
    private sharedService: SharedService,
    private storeService: StoreService,
    private branchService: BranchService,
    private permissionService : PermissionService) {
    this.routingChanges();
  }

  updateProps(config: ILayout) {
    this.appHeaderDisplay = this.layout.getProp(
      'app.header.display',
      config
    ) as boolean;
    // view
    this.appSidebarDefaultCollapseDesktopEnabled = this.layout.getProp(
      'app.sidebar.default.collapse.desktop.enabled',
      config
    ) as boolean;
    this.appSidebarDisplay = this.layout.getProp(
      'app.sidebar.display',
      config
    ) as boolean;
    this.appHeaderDefaultContent = this.layout.getProp(
      'app.header.default.content',
      config
    ) as string;
    this.appHeaderDefaulMenuDisplay = this.layout.getProp(
      'app.header.default.menu.display',
      config
    ) as boolean;
    this.appPageTitleDisplay = this.layout.getProp(
      'app.pageTitle.display',
      config
    ) as boolean;

    // body attrs and container css classes
    this.appHeaderDefaultFixedDesktop = this.layout.getProp(
      'app.header.default.fixed.desktop',
      config
    ) as boolean;
    if (this.appHeaderDefaultFixedDesktop) {
      document.body.setAttribute('data-kt-app-header-fixed', 'true');
    }

    this.appHeaderDefaultFixedMobile = this.layout.getProp(
      'app.header.default.fixed.mobile',
      config
    ) as boolean;
    if (this.appHeaderDefaultFixedMobile) {
      document.body.setAttribute('data-kt-app-header-fixed-mobile', 'true');
    }

    this.appHeaderDefaultContainer = this.layout.getProp(
      'appHeaderDefaultContainer',
      config
    ) as 'fixed' | 'fluid';
    this.headerContainerCssClass =
      this.appHeaderDefaultContainer === 'fixed'
        ? 'container-xxl'
        : 'container-fluid';

    this.appHeaderDefaultContainerClass = this.layout.getProp(
      'app.header.default.containerClass',
      config
    ) as string;
    if (this.appHeaderDefaultContainerClass) {
      this.headerContainerCssClass += ` ${this.appHeaderDefaultContainerClass}`;
    }

    this.appHeaderDefaultStacked = this.layout.getProp(
      'app.header.default.stacked',
      config
    ) as boolean;
    if (this.appHeaderDefaultStacked) {
      document.body.setAttribute('data-kt-app-header-stacked', 'true');
    }

    // Primary header
    // Secondary header
  }

  ngOnInit(): void {
    const subscr = this.layout.layoutConfigSubject
      .asObservable()
      .subscribe((config: ILayout) => {
        this.updateProps(config);
      });
    this.unsubscribe.push(subscr);
    const layoutSubscr = this.layout.currentLayoutTypeSubject
      .asObservable()
      .subscribe((layout) => {
        this.currentLayoutType = layout;
      });
    this.unsubscribe.push(layoutSubscr);

    this.formInit();
    this.storeService.getStoreValue.subscribe((value) => {
      if(value.storeId){
          this.form.controls.storeId.setValue(value.storeId);
          const selectedStore = this.storeList.find((e:any) => e.id == value.storeId);
          this.branchList = selectedStore?.branch;
          this.isBranch = selectedStore?.branch && selectedStore.branch.length > 0 ? true : false;
          }
      else{
        this.getStoreList()
      }
      });
      this.branchService.getBranchValue.subscribe((value) => {
          this.form.controls.branchId.setValue(value.branchId);
      });

    this.sharedService.getUpdateStoreList.subscribe((response) =>{
      console.log('response =>',response);
      if(response && response.id){
        this.isStoreId = response.id;
      }
      this.getStoreList()
    })

  }


   formInit(){
    this.form = this.fb.group({
      storeId:[""],
      branchId:[""]
    })
    this.sharedService.setDropdownValue({storeId : this.form.value.storeId , branchId : this.form.value.branchId})
  }

  getStoreList(){
    this.commonProvider.GetMethod(this.apiURL.getStoreandBranchList, null).then((response: any) => {
      if (response.data) {
        this.storeList = response.data.allowedStores;
        if(this.permissionService.hasRole(this.role.SUPERADMIN)){
          if(this.isStoreId){
            this.form.controls.storeId.setValue(this.isStoreId)
          }else{
            this.form.controls.storeId.setValue('%20')
          }
        }else{
          if(this.isStoreId){
            this.form.controls.storeId.setValue(this.isStoreId)
            this.branchList = this.storeList.find((e:any) => e.id == this.isStoreId)?.branch
          }else{
            this.form.controls.storeId.setValue(this.storeList[0].id)
            this.branchList = this.storeList[0].branch
          }
         
        }
        this.sharedService.setDropdownValue({storeId : this.form.value.storeId , branchId : this.form.value.branchId})
      } else {
      }
    }).catch((err: any) => {
      console.error('Error fetching stores:', err);
    });
  }

  onStoreChange(event: any){
    const selectedStoreId = event.target?.value;
    this.form.controls.branchId.setValue("");
    const selectedStore = this.storeList.find((e:any) => e.id == selectedStoreId);
    this.branchList = selectedStore?.branch;
    this.isBranch = selectedStore?.branch && selectedStore.branch.length > 0 ? true : false;
    this.sharedService.setDropdownValue({storeId : this.form.value.storeId, branchId : '' })

  }

  onBranchChange(event:any){
    this.sharedService.setDropdownValue({storeId : this.form.value.storeId, branchId : this.form.value.branchId })
    console.log(' this.form.value.branchId  =>', this.form.value.branchId );
    console.log('event =>',event.target.value);
    
    // this.branchService.setBranchValue(this.form.value.branchId, false)
    // this.sharedService.setDropdownValue( this.form.value.storeId && this.form.value.branchId ? {storeId : this.form.value.storeId , branchId : this.form.value.branchId} : {storeId : this.form.value.storeId, branchId : '' })
  }

  routingChanges() {
    const routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd || event instanceof NavigationCancel) {
        MenuComponent.reinitialization();
      }
    });
    this.unsubscribe.push(routerSubscription);
  }

  ngOnDestroy() {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
  }
}
