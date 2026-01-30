export const PageType = {
    GAME: 'game',
    ACTIVEPACK: 'active-pack',
    USER: 'users',
    BANKDEPOSITE: 'bank-deposit',
    STORE: 'store',
    STOREADMIN: 'store-admin',
    BRANCHADMIN: 'branch-admin',
    BRANCH: 'branch',
    EMPLOYEE :'employee',
    INVENTORY :'inventory',
    CLOSEOUT :'close-out',
}


export const Version ={
    V1 :'v1'
}

export const Permission = 
{
    // STORE
    STORE : 'Store',
    STOREVIEW : 'StoreView',
    STOREADD : 'StoreAdd',
    STOREEDIT : 'StoreEdit',
    STOREDELETE : 'StoreDelete',
    STOREREACTIVE : 'StoreReactive',
    
    // STORE ADMIN
    STOREADMIN : 'StoreAdmin',
    STOREADMINADD :'StoreAdminAdd',
    STOREADMINEDIT :'StoreAdminEdit',
    STOREADMINDELETE :'StoreAdminDelete',
    STOREADMINVIEW :'StoreAdminView',
    STOREADMINREACTIVE : 'StoreAdminReactive',

    // BRANCH
    BRANCH : 'Branch',
    BRANCHADD : 'BranchAdd',
    BRANCHEDIT  : 'BranchEdit',
    BRANCHDELETE : 'BranchDelete',
    BRANCHVIEW : 'BranchView',
    BRANCHREACTIVE :'BranchReactive',

    // BRANCH ADMIN
    BRANCHADMIN : 'BranchAdmin',
    BRANCHADMINADD : 'BranchAdminAdd',
    BRANCHADMINEDIT : 'BranchAdminEdit',
    BRANCHADMINDELETE : 'BranchAdminDelete',
    BRANCHADMINVIEW : 'BranchAdminView',
    BRANCHADMINREACTIVE :'BranchAdminReactive',

    // EMPLOYEE
    EMPLOYEE : 'Employee',
    EMPLOYEEADD : 'EmployeeAdd',
    EMPLOYEEEDIT : 'EmployeeEdit',
    EMPLOYEEDELETE : 'EmployeeDelete',
    EMPLOYEEVIEW : 'EmployeeView',
    EMPLOYEEREACTIVE :'EmployeeReactive',
    
    // GAMES
    GAME : 'Game',
    GAMEADD : 'GameAdd',
    GAMEEDIT : 'GameEdit',
    GAMEDELETE : 'GameDelete',
    GAMEVIEW : 'GameView',
    GAMEREACTIVE :'GameReactive',

    // PACKS
    ACTIVEPACKS:  'ActivePacks',
    ACTIVEPACKSADD: 'ActivePacksAdd',
    ACTIVEPACKSEDIT: 'ActivePacksEdit',
    ACTIVEPACKSDELETE: 'ActivePacksDelete',
    ACTIVEPACKSVIEW: 'ActivePacksView',
    ACTIVEPACKSACTIVE: 'ActivePacksActive',
    ACTIVEPACKSSEARCH: 'ActivePacksSearch',
    ACTIVEPACKSSCAN: 'ActivePacksScan',

    // INVENTORY
    INVENTORY: 'Inventory',
    INVENTORYVIEW: 'InventoryView',
    INVENTORYSEARCH: 'InventorySearch',
    INVENTORYSCAN: 'InventoryScan',
    INVENTORYACTIVE: 'InventoryActive',

    // CLOSEOUT
    CLOSEOUT : 'CloseOut',
    CLOSEOUTVIEW : 'CloseOutView',
    CLOSEOUTSEARCH : 'CloseOutSearch',
    CLOSEOUTSCAN : 'CloseOutScan',
    CLOSEOUTADD : 'CloseOutAdd',
    CLOSEOUTEDIT : 'CloseOutEdit',
    CLOSEOUTDELETE : 'CloseOutDelete',
    CLOSEOUTSALEWHOLEPACK : 'CloseOutSaleWholePack',
    CLOSEOUTREVERTSOLDPACK : 'CloseOutRevertSoldPack',

    // RETURNTICKET 
    RETURNTICKET:'ReturnTicket',
    RETURNTICKETSEARCH :'ReturnTicketSerach',
    RETURNTICKETSCAN:'ReturnTicketScan',

    //BANKDEPOSITE
    BANKDEPOSITE: 'BankDeposite',
    BANKDEPOSITEADD: 'BankDepositeAdd',
    BANKDEPOSITEEDIT: 'BankDepositeEdit',
    BANKDEPOSITEDELETE: 'BankDepositeDelete',
    BANKDEPOSITEVIEW: 'BankDepositeView',
    BANKDEPOSITEREACTIVE: 'BankDepositeReactive',

    // REPORT
        REPORT:'Report',
        DAILYSHIFTREPORT: 'DailyShiftReport',
        SALESREPORT: 'SalesReport',
        TICKETREPORT: 'TicketReport',
        SALESREPORTBYGAME: 'SalesReportByGame',
        DETAILEDGAMESALESSUMMARY: 'DetailedGameSalesSummary',
        CURRENTSTOCKBYGAME: 'CurrentStockByGame',
        SALESBYDAY: 'SalesByDay',
        REORDERLEVELREPORT: 'ReorderLevelReport',
        COMMISSIONREPORT: 'CommissionReport',
        ACTIVATEDPACKSBYGAME: 'ActivatedPacksByGame',
        BANKDEPOSITEREPORT: 'BankDepositeReport',
        RETURNTICKETREPORT: 'ReturnTicketReport',
    
}

export const Roles = {
    SUPERADMIN:'SuperAdmin',
    STOREADMIN : 'StoreAdmin',
    BRANCHADMIN:'BranchAdmin',
    EMPLOYEE : 'Employee'
}

export const Actions ={
    DELETE : 'delete',
    REACTIVE : 'reactive',
    BULK :'bulk',
    SINGLE :'single',
    EXCEL:'Excel'
}


export const Status ={
    ACTIVE : 'Active',
    INACTIVE : 'InActive',
    INSTOCK : 'InStock',
    SOLD : 'Sold',
    RETURN : 'Return',
}

export const ReportType = {
    DAILYSHIFT : 'Daily Shift Report',
    SALESREPORT :'Sales Report',
    TICKETREPORT :'Ticket Report',
    SALESREPORTBYGAME :'Sales Report by Game',
    DETAILEDGAMESALESSUMMERY :'Detailed Game Sales Summery',
    CURRENTSTOCKBYGAME :'Current Stock by Game',
    SALESBYDAY :'Sales by Day',
    REORDERLEVELREPORT :'Reorder Level Report',
    COMMISSIONREPORT :'Commission Report',
    ACTIVATEDPACKSBYGAME :'Activated Packs by Game',
    BANKDEPOSITEREPORT :'Bank Deposit Report',
    RETURNTICKETREPORT :'Return Ticket Report',
}

export const DateRangeType = {
    ALLTIME: '',
    TODAY: 'Today',
    YESTERDAY: 'Yesterday',
    CURRENTWEEK: 'CURRENT WEEK',
    LASTWEEK: 'LAST WEEK',
    CURRENTMONTH: 'CURRENT MONTH',
    LASTMONTH: 'LAST MONTH',
    CURRENTQUARTER: 'CURRENT QUARTER',
    LASTQUARTER: 'LAST QUARTER',
    CURRENTYEAR: 'CURRENT YEAR',
    LASTYEAR: 'LAST YEAR',
    CUSTOMDATE: 'CUSTOMDATE',
}
 

