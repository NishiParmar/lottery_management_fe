import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { MatTable, MatTableDataSource } from '@angular/material/table';
import { TranslateService } from '@ngx-translate/core';
import { SwalComponent } from '@sweetalert2/ngx-sweetalert2';
import { Actions, PageType, Permission, Status } from 'src/app/common/constant';
import { SweetAlertOptions } from 'sweetalert2';
import { Router } from '@angular/router';
import { StoreService } from 'src/app/service/store.service';
import { BranchService } from 'src/app/service/branch.service';
import { SelectionModel } from '@angular/cdk/collections';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { SiteRoutes } from 'src/app/common/site-route';
import { ActivatedRoute } from '@angular/router';
import { PermissionService } from 'src/app/service/permission.service';

@Component({
  selector: 'app-data-table',
  templateUrl: './data-table.component.html',
  styleUrl: './data-table.component.scss'
})
export class DataTableComponent {
  @ViewChild('selectStoreSwal', { static: false }) selectStoreSwal!: SwalComponent;
  @Input() columnList: any[] = [];
  @Input() tableData: any = []
  @Input() paginationLength: any = []
  @Input() gameList: any[] = []
  @Input() type: string
  @Input() storeOrBranchId: string
  @Input() isCloseOutEdit: boolean
  displayedColumns: any[] = [];
  displayedColumnKeys: string[] = [];
  dataSource!: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator: MatPaginator | null = null;
  @ViewChild(MatSort) sort: MatSort | null = null;
  @Output() editRecord = new EventEmitter<any>();
  @Output() deleteRecord = new EventEmitter<{ type: string; data: any }>();
  @Output() activePack = new EventEmitter<{ data: any }>();
  @Output() salePack = new EventEmitter<any>();
  @Output() revertSoldPack = new EventEmitter<any>();
  @Output() actionOnTable = new EventEmitter<any>();
  permissionList = Permission;
  pageType = PageType;
  storeAdminEdit = Permission.STOREADMINEDIT
  storeAdminDelete = Permission.STOREADMINDELETE;
  storeEdit = Permission.STOREEDIT;
  storeDelete = Permission.STOREDELETE;

  branchAdminEdit = Permission.BRANCHADMINEDIT;
  branchAdminDelete = Permission.BRANCHADMINDELETE;
  branchEdit = Permission.BRANCHEDIT;
  branchDelete = Permission.BRANCHDELETE;

  employeeEdit = Permission.EMPLOYEEEDIT;
  employeeDelete = Permission.EMPLOYEEDELETE;

  gameEdit = Permission.GAMEEDIT;
  gameDelete = Permission.GAMEDELETE;

  branchAdminReactive = Permission.BRANCHADMINREACTIVE;
  branchReactive = Permission.BRANCHREACTIVE;
  storeReactive = Permission.STOREREACTIVE;
  storeAdminReactive = Permission.STOREADMINREACTIVE;
  employeeReactive = Permission.EMPLOYEEREACTIVE;
  gameReactive = Permission.GAMEREACTIVE;

  storeAdmin = Permission.STOREADMIN;
  branchAdmin = Permission.BRANCHADMIN;

  activePackEdit = Permission.ACTIVEPACKSEDIT;
  activePackdelete = Permission.ACTIVEPACKSDELETE;
  activePackActive = Permission.ACTIVEPACKSACTIVE;
  inventoryView = Permission.INVENTORYVIEW;
  closeOutSaleWholePack = Permission.CLOSEOUTSALEWHOLEPACK;
  closeOutRevertSoldPack = Permission.CLOSEOUTREVERTSOLDPACK;
  
  bankDepositeEdit = Permission.BANKDEPOSITEEDIT;
  bankDepositeDelete = Permission.BANKDEPOSITEDELETE;  
  bankDepositeReactive = Permission.BANKDEPOSITEREACTIVE;
  
  activepackViewfrominventory = Permission.ACTIVEPACKSVIEW;

  @Output() soldValueTotal = new EventEmitter<number>();

  isActive = Status.ACTIVE;
  isInActive = Status.INACTIVE;
  isInStock = Status.INSTOCK;
  isSold = Status.SOLD;
  isReturn = Status.RETURN;

  title = '';
  selectedStatus = '0';
  selectedGameId = '0';
  // selectedPackStatus = this.isInStock ;
  currentPageData: any[] = [];

  siteRoutes = SiteRoutes;
  totalTickets: number = 0;
  totalValue: number = 0;

  action = Actions;
  @ViewChild('deleteSwal', { static: false }) deleteSwal!: SwalComponent;
  swalOptions: SweetAlertOptions = { buttonsStyling: false };
  selection = new SelectionModel<any>(true, []);
  @ViewChild(MatTable, { static: false }) table: MatTable<any>;

  totalRecords :number;
  page=10;
  sortType:string;
  sortColumn:string;
  constructor(private translate: TranslateService,
    private storeService: StoreService,
    private router: Router,
    private branchService: BranchService,
    private route: ActivatedRoute,
     private permissionService : PermissionService,
  ) {
    this.translate.setDefaultLang('en');
    this.translate.use(localStorage.getItem('language') || 'en');
    console.log('columnList =>', this.columnList);
  }

  ngOnInit(): void {
    this.selectedStatus = this.type == this.pageType.ACTIVEPACK ? this.isInStock : '0';
    this.displayedColumns = this.columnList;

    if (this.type == this.pageType.ACTIVEPACK) {
      this.displayedColumnKeys = [...this.displayedColumns.map(h => h.value)];
      this.dataSource = new MatTableDataSource(this.tableData.items);
      this.totalRecords  = this.tableData.totalRecords;
      this.page = this.tableData.pageSize;
      this.dataSource.paginator = this.paginator;
      this.route.queryParams.subscribe(params => {
        const gameCode = params['gameCode'];
        if (gameCode) {
          this.selectedGameId = gameCode
          // Remove query param from the URL after filtering
          this.router.navigate([], {
            queryParams: { gameCode: null },
            queryParamsHandling: 'merge',
            replaceUrl: true
          });
        }
      });
    } else if (this.type == this.pageType.INVENTORY || this.type == this.pageType.CLOSEOUT) {
      this.displayedColumnKeys = [...this.displayedColumns.map(h => h.value)];
      this.dataSource = new MatTableDataSource(this.tableData.items);
      this.totalRecords  = this.tableData.totalRecords;
      this.page = this.tableData.pageSize;
      // this.dataSource.paginator = this.paginator;
    }
    else {
    //   if(
    //   (this.type == this.pageType.STORE && (this.permissionService.hasPermission(this.storeDelete) || this.permissionService.hasPermission(this.storeReactive))) ||
    //   (this.type == this.pageType.BRANCH && (this.permissionService.hasPermission(this.branchDelete) || this.permissionService.hasPermission(this.branchReactive)) ) ||
    //   (this.type == this.pageType.EMPLOYEE && (this.permissionService.hasPermission(this.employeeDelete) || this.permissionService.hasPermission(this.employeeReactive))) ||
    //   (this.type == this.pageType.GAME && (this.permissionService.hasPermission(this.gameDelete) || this.permissionService.hasPermission(this.gameReactive))) ||
    //   (this.type == this.pageType.BANKDEPOSITE && (this.permissionService.hasPermission(this.bankDepositeDelete) || this.permissionService.hasPermission(this.bankDepositeReactive)))){
    //     this.displayedColumnKeys = ['select', ...this.displayedColumns.map(h => h.value)];
    //   }else{
        this.displayedColumnKeys = [...this.displayedColumns.map(h => h.value)];
    //   }
    
      this.dataSource = new MatTableDataSource(this.tableData.items);
      this.totalRecords  = this.tableData.totalRecords;
      this.page = this.tableData.pageSize;
      // this.dataSource.paginator = this.paginator;
    }
  }

  ngOnChanges(changes: SimpleChanges) {

    if (changes['paginationLength'] && changes['paginationLength'].currentValue) {
      this.totalRecords = changes['paginationLength'].currentValue;
    }
    if (changes['tableData'] && changes['tableData'].currentValue) {
      this.dataSource = new MatTableDataSource(this.tableData.items);
      this.totalRecords  = this.tableData.totalRecords;
      this.page = this.tableData.pageSize;
      // this.dataSource.paginator = this.paginator;

      if (this.paginator) {
        // this.dataSource.paginator = this.paginator;
        this.paginator.page.subscribe(() => {
          this.updateCurrentPageData();
        });
        this.updateCurrentPageData();
      }
      if (this.sort) {
        this.dataSource.sort = this.sort;
      }
      if (this.type == this.pageType.ACTIVEPACK) {
        this.onStatusChange();
      }
    }
  }

  ngAfterViewInit() {
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
    if (this.sort) {
      this.dataSource.sort = this.sort;
    }

  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.actionOnTable.emit({search : filterValue})
    // this.dataSource.filter = filterValue.trim().toLowerCase();

    // if (this.dataSource.paginator) {
    //   this.dataSource.paginator.firstPage();
    // }
  }

  onEdit(data: any) {
    this.editRecord.emit(data);
  }

  onDelete(type: string, data?: any) {
    this.title = 'Are you sure you want to delete the record(s)?';
    this.updateSwalOptions(this.title);
    let ids: any;
    if (type == this.action.BULK) {
      const selectedRows = this.selection.selected;
      ids = selectedRows.map(item => item.id);
      console.log(ids);
    }

    if (type == this.action.SINGLE) {
      ids = [data.id]
    }
    setTimeout(() => {
      if (this.deleteSwal) {
        this.deleteSwal.fire().then((clicked) => {
          if (clicked.isConfirmed) {
            this.selection.clear();
            this.deleteRecord.emit({ type: Actions.DELETE, data: ids });
            this.selectedStatus = '0'
          }
        });
      }
    });
  }

  onAdminSelect(data: any) {
    if (data.parentId) {
      this.storeService.setStoreValue(data.parentId, false);
      this.branchService.setBranchValue(data.id, true);
      this.router.navigate([this.siteRoutes.branchAdmin]);
    }
    else {
      this.storeService.setStoreValue(data.id, true);
      this.branchService.setBranchValue('', false);
      this.router.navigate([this.siteRoutes.storeAdmin]);
    }
  }

  onReactive(type: string, data?: any) {
    this.title = 'Are you sure you want to re-active the record(s)?';
    this.updateSwalOptions(this.title);
    let ids: any;
    if (type == this.action.BULK) {
      const selectedRows = this.selection.selected;
      ids = selectedRows.map(item => item.id);
      console.log(ids);
    }

    if (type == this.action.SINGLE) {
      ids = [data.id]
    }
    setTimeout(() => {
      if (this.deleteSwal) {
        this.deleteSwal.fire().then((clicked) => {
          if (clicked.isConfirmed) {
            this.selection.clear();
            this.deleteRecord.emit({ type: Actions.REACTIVE, data: ids });
            this.selectedStatus = '0'
          }
        });
      }
    });
  }

  onActive(data?: any) {
    this.title = 'Are you sure you want to active the pack?';
    this.updateSwalOptions(this.title);

    setTimeout(() => {
      if (this.deleteSwal) {
        this.deleteSwal.fire().then((clicked) => {
          if (clicked.isConfirmed) {
            this.selection.clear();
            this.activePack.emit({ data: [data.id] });
            this.selectedStatus = '0'
          }
        });
      }
    });
  }


  updateSwalOptions(title: string) {
    this.swalOptions = {
      ...this.swalOptions,
      title: title,
      text:'',
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText:'Yes',
      cancelButtonText: 'No'
    };
  }

  getCheck(data: any, type: string) {
    let checkStatus = false;
    if (this.type == this.pageType.ACTIVEPACK) {
      if (data.statusName === type) {
        checkStatus = true;
      }
    } else {
      if (data.status === type) {
        checkStatus = true;
      }
    }

    return checkStatus;
  }

  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  showFilterWarning() {
    this.swalOptions = {
      ...this.swalOptions,
      title: 'Filter Required',
      text: 'Please select either Active or Inactive status before performing a bulk action.',
      showCancelButton: false,
      confirmButtonText: 'OK'
    };
    setTimeout(() => {
      if (this.deleteSwal) {
        this.deleteSwal.fire();
      }
    });
  }

  toggleAllRows(event: MatCheckboxChange) {
    console.log('Toggle All Rows Clicked', this.selectedStatus, this.selectedStatus === '0');

    if (this.selectedStatus === '0') {
      this.showFilterWarning();
      event.source.checked = false; // Ensure checkbox remains unchecked
      return;
    }

    // Allow selection when status is valid
    this.isAllSelected() ? this.selection.clear() : this.selection.select(...this.dataSource.filteredData);
  }

  toggleRow(row: any, event: MatCheckboxChange) {
    if (this.selectedStatus === '0') {
      this.showFilterWarning();
      event.source.checked = false; // Prevent selection
    } else {
      this.selection.toggle(row);
    }
  }

  /** The label for the checkbox on the passed row */
  checkboxLabel(row?: any): string {
    if (!row) {
      return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.position + 1}`;
  }

  onStatusChange() {
    
    if(this.selectedStatus == this.isActive){
      if(
        (this.type == this.pageType.STORE && this.permissionService.hasPermission(this.storeDelete)) ||
        (this.type == this.pageType.BRANCH && this.permissionService.hasPermission(this.branchDelete) ) ||
        (this.type == this.pageType.EMPLOYEE && this.permissionService.hasPermission(this.employeeDelete)) ||
        (this.type == this.pageType.GAME && this.permissionService.hasPermission(this.gameDelete)) ||
        (this.type == this.pageType.BANKDEPOSITE && this.permissionService.hasPermission(this.bankDepositeDelete))){
          this.displayedColumnKeys = ['select', ...this.displayedColumns.map(h => h.value)];
        }
    }else if(this.selectedStatus == this.isInActive){
      if(
        (this.type == this.pageType.STORE &&  this.permissionService.hasPermission(this.storeReactive)) ||
        (this.type == this.pageType.BRANCH &&  this.permissionService.hasPermission(this.branchReactive)) ||
        (this.type == this.pageType.EMPLOYEE &&  this.permissionService.hasPermission(this.employeeReactive)) ||
        (this.type == this.pageType.GAME &&  this.permissionService.hasPermission(this.gameReactive)) ||
        (this.type == this.pageType.BANKDEPOSITE &&  this.permissionService.hasPermission(this.bankDepositeReactive))){
          this.displayedColumnKeys = ['select', ...this.displayedColumns.map(h => h.value)];
        }
    }else{
      this.displayedColumnKeys = [...this.displayedColumns.map(h => h.value)];
    }
    if (this.table) {
      this.table.renderRows();
    }
    let filteredData = this.tableData;

    // If not ACTIVEPACK and selectedStatus is '0', show all
    if (this.selectedStatus === '0' && this.type !== this.pageType.ACTIVEPACK) {
      this.dataSource.data = filteredData;
    } else {
      if (this.type === this.pageType.ACTIVEPACK) {
        // Filter by game if selected
        if (this.selectedGameId !== '0') {
          filteredData = filteredData.filter((item:any) => item.game.code == this.selectedGameId);
        }
        // Status logic
        if (this.selectedStatus === this.isInStock) {
          filteredData = filteredData.filter((item:any) =>
            item.statusName === this.isInActive || item.statusName === this.isActive
          );
        } else {
          if (this.selectedStatus === '0') {
          }
          else {
            filteredData = filteredData.filter((item:any) => item.statusName === this.selectedStatus);
          }
        }
      } else {
        // Non-ACTIVEPACK logic
        // filteredData = filteredData.filter(item => item.status === this.selectedStatus);
        if (this.selectedStatus === this.isInStock) {
          filteredData = filteredData.filter((item:any) =>
            item.statusName === this.isInActive || item.statusName === this.isActive
          );
        } else {
          filteredData = filteredData.filter((item:any) => item.status === this.selectedStatus);
        }
      }

      this.dataSource.data = filteredData;
      if(this.type != this.pageType.INVENTORY){
        this.updateCurrentPageData();
      }
    }

    this.selection.clear();

    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }

    if (this.sort) {
      this.dataSource.sort = this.sort;
    }

    if (this.type === this.pageType.ACTIVEPACK) {
      // this.calculateTotals();
    }
  }


  preventSelection(event: Event) {
    if (this.selectedStatus === '0') {
      event.preventDefault();
    }
  }


  onGameChange(event: any) {
    let filteredData = this.tableData;

    // Filter by game ID if not '0'
    if (this.selectedGameId !== '0') {
      filteredData = filteredData.filter((item:any) => item.game.code == this.selectedGameId);
    }

    // Additional filtering if on ACTIVEPACK page
    if (this.type === this.pageType.ACTIVEPACK) {
      if (this.selectedStatus !== '0') {
        if (this.selectedStatus == this.isInStock) {
          filteredData = filteredData.filter((item:any) =>
            item.statusName === this.isInActive || item.statusName === this.isActive
          );
        } else {
          filteredData = filteredData.filter((item:any) => item.statusName === this.selectedStatus);
        }
      }
    }

    this.dataSource.data = filteredData;

    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }

    if (this.sort) {
      this.dataSource.sort = this.sort;
    }

    if (this.type === this.pageType.ACTIVEPACK) {
      this.updateCurrentPageData();
    }
  }

  onViewPack(data?: any) {
    this.router.navigate([this.siteRoutes.activePacks], {
      queryParams: { gameCode: data.code }
    });
  }

  getTotalByKey(key: string): string {
    let updatedData: any[] = [];
    if (this.type === this.pageType.CLOSEOUT) {
      updatedData = this.tableData;
    } else {
      updatedData = this.currentPageData;
    }
    
    if (!updatedData?.length) return '';
  
    const total = updatedData.reduce((acc: number, row: any) => {
      const value = parseFloat(row[key]) || 0;
      return acc + value;
    }, 0);
  
    if (key === 'soldValue') {
      this.soldValueTotal.emit(total);
    }
  
    return total > 0 ? total.toFixed(2) : '';
  }

  updateCurrentPageData() {
    if (!this.paginator || !this.dataSource) return;
  
    const startIndex = this.paginator.pageIndex * this.paginator.pageSize;
    const endIndex = startIndex + this.paginator.pageSize;
  
    const filtered = this.dataSource.filteredData; // this includes filtering results
    this.currentPageData = filtered.slice(startIndex, endIndex);
  }
 
  onSalePack(data?: any) {
    if(this.storeOrBranchId == '%20'){
      this.selectStoreSwal.fire();
      return;
    }
    this.title = 'Are you sure you want to sale whole pack?';
    this.updateSwalOptions(this.title);

    setTimeout(() => {
      if (this.deleteSwal) {
        this.deleteSwal.fire().then((clicked) => {
          if (clicked.isConfirmed) {
            this.salePack.emit(data);
          }
        });
      }
    });
  }
  
  onRevertSoldPack(data?: any) {
    if(this.storeOrBranchId == '%20'){
      this.selectStoreSwal.fire();
      return;
    }

    this.title = 'Are you sure you want to revert sale of this pack?';
    this.updateSwalOptions(this.title);

    setTimeout(() => {
      if (this.deleteSwal) {
        this.deleteSwal.fire().then((clicked) => {
          if (clicked.isConfirmed) {
            this.revertSoldPack.emit(data);
          }
        });
      }
    });
  }
  onSortChange(sort: Sort) {
    console.log('sorting event =>',sort);
    
    this.actionOnTable.emit({sortColumn : sort.active, sortBy:sort.direction})
  // this.sortField = sort.active;
  // this.sortDirection = sort.direction;
  // this.pageIndex = 0; // reset to first page on sort
  // this.loadTableData();
}

  onPageChange(event: PageEvent) {
    console.log('pagination event =>',event);
    
    // this.pageIndex = event.pageIndex;
    // this.pageSize = event.pageSize;
    // this.loadTableData();
  }

}