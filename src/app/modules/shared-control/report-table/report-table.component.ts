import { Component, Input, OnDestroy, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { PageType, ReportType } from 'src/app/common/constant';
@Component({
  selector: 'app-report-table',
  templateUrl: './report-table.component.html',
  styleUrl: './report-table.component.scss'
})

export class ReportTableComponent implements OnInit , OnDestroy {
  @Input() columnList: any[] = [];
  @Input() tableData: any[] = []
  @Input() type: string;
  reportType = ReportType;
  @ViewChild(MatPaginator) paginator: MatPaginator | null = null;
  @ViewChild(MatSort) sort: MatSort | null = null;
  pageType = PageType;
  currentPageData: any[] = [];
  displayedColumnKeys: string[] = [];
  displayedColumns: any[] = [];
  dataSource!: MatTableDataSource<any>;
  
  ngOnInit(): void {
    this.dataSource = new MatTableDataSource(this.tableData);
    this.displayedColumns = this.columnList;
    this.displayedColumnKeys = [...this.displayedColumns.map(h => h.value)];
  }

  ngAfterViewInit() {
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
      this.paginator.page.subscribe(() => {
        this.updateCurrentPageData();
      });
    }
    else{
      this.currentPageData = this.dataSource.data;
    }
    if (this.sort) {
      this.dataSource.sort = this.sort;
    }
    this.updateCurrentPageData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tableData'] && this.tableData) {
      this.dataSource = new MatTableDataSource(this.tableData);
    }

    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
      this.updateCurrentPageData();
    }
    if (this.sort) {
      this.dataSource.sort = this.sort;
    }

    if (changes['columnList'] && this.columnList) {
      this.displayedColumns = this.columnList;
      this.displayedColumnKeys = this.columnList.map(h => h.value);
    }
  }

  updateCurrentPageData(): void {
    if (this.paginator) {
      const startIndex = this.paginator.pageIndex * this.paginator.pageSize;
      const endIndex = startIndex + this.paginator.pageSize;
      this.currentPageData = this.dataSource.data.slice(startIndex, endIndex);
    } else {
      this.currentPageData = this.dataSource.data;
    }
  }

  getCurrentPageColumnTotal(key: string): number {
    const dataToUse = this.paginator ? this.currentPageData : this.dataSource.data;
  
    return dataToUse
      .map(item => {
        const value = item[key];
        if (typeof value === 'string') {
          return Number(value.replace(/[^0-9.-]+/g, '')) || 0; // Removes $, commas, etc.
        }
        return Number(value) || 0;
      })
      .reduce((sum, val) => sum + val, 0);
  }
  
  ngOnDestroy(): void {
    
  }

  // getTotalByKey(key: string): string {
  //   let updatedData: any[] = [];
  //   if (this.type === this.pageType.CLOSEOUT) {
  //     updatedData = this.tableData;
  //   } else {
  //     updatedData = this.currentPageData;
  //   }
    
  //   if (!updatedData?.length) return '0.00';
  
  //   const total = updatedData.reduce((acc: number, row: any) => {
  //     const value = parseFloat(row[key]) || 0;
  //     return acc + value;
  //   }, 0);
  
  //   if (key === 'soldValue') {
  //     this.soldValueTotal.emit(total);
  //   }
  
  //   return total > 0 ? total.toFixed(2) : '0.00';
  // }

}
