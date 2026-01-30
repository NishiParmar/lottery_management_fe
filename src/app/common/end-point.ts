export const APIUrls = {
    login: '/auth/signin',
    resetPassword: '/auth/resetpassword',
    changePassword: '/auth/changepassword',
    forgotPassword: '/auth/forgotpassword',

    getStates: '/states',
    getStores: '/stores',

    storeCreate: '/store/create',
    storeUpdate: '/store/update/:id',
    // getStore: '/store/:id',

    getBankDeposits: '/bank-deposits',
    getActivePacks: '/active-packs',


    // Store Admin APIs
    getStoreAdminList : '/users/storeadmin/list/',
    addStoreAdmin :'/users/storeadmin/create',
    updateStoreAdmin : '/users/storeadmin/update',
    deleteStoreAdmin:'/users/storeadmin/delete',
    reactiveStoreAdmin:'/users/storeadmin/reactive',


    // Store APIs
    getStoreAdminListForStore:'/users/storeadmin/active/list',
    addStore :'/stores/store/create',
    getStoreList : '/stores/store/list',
    getStore: '/stores/store/',
    updateStore : '/stores/store/update',
    deleteStore:'/stores/store/delete',
    reactiveStore :'/stores/store/reactive',
    
    // Branch Admin APIs
    getBranchAdminList : '/users/branchadmin/list/',
    addBranchAdmin :'/users/branchadmin/create',
    updateBranchAdmin : '/users/branchadmin/update',
    deleteBranchAdmin:'/users/branchadmin/delete',
    reactiveBranchAdmin:'/users/branchadmin/reactive',

    // Branch APIs
    getBranchList : '/branches/branch/list/',
    addBranch :'/branches/branch/create',
    updateBranch : '/branches/branch/update',
    deleteBranch:'/branches/branch/delete',
    reactiveBranch:'/branches/branch/reactive',
    getBranch:'/branches/branch/',
    getBranchAdminListForBranch:'/users/branchadmin/active/list',
    getActiveStoreListForBranch:'/stores/store/active/list',

    // store and branch list for dropdown
    getStoreandBranchList :'/auth',

    // Employee
    getEmployeeList : '/users/employee/list/',
    addEmployee : '/users/employee/create',
    getEmployeebyId : '/users/employee/',
    updateEmployee :'/users/employee/update',
    deleteEmployee :'/users/employee/delete',
    reactiveEmployee :'/users/employee/reactive',



    // Permission List
    getPermissionList  : '/permissions/permission/list',

    //Games
    getGames: '/games/game/list',
    addGame : '/games/game/create',
    getGamebyId : '/games/game/',
    updateGame :'/games/game/update',
    deleteGame :'/games/game/delete/',
    reactiveGame :'/games/game/reactive/',
    validateCode: '/stores/store/validatecode/',
    
    //Active packs
    scanPack: '/packs/pack/scan',
    getPack : '/packs/pack/list/',
    addPack : '/packs/pack/create',
    getPackbyId: '/packs/pack/',
    activePack : '/packs/pack/active',
    updatePack :'/packs/pack/update',
    deletePack :'/packs/pack/delete',
    detailPack :'/packs/pack/details/',
    allGame: '/games/game/list/dropdown',

    //Inventory
    detailInventory: '/inventories/inventory/details/',
    scanInventory: '/inventories/inventory/scan',
    getInventory: '/inventories/inventory/list/',

    // CloseOut
    getCloseOut : '/closeouts/closeout/list/',
    saleWholePackCloseOut : '/closeouts/closeout/salewholepack/',
    revertpackSaleCloseOut : '/closeouts/closeout/revertpacksale/',
    serachCloseOut : '/closeouts/closeout/serach/',
    scanCloseOut : '/closeouts/closeout/scan',
    addCloseOut : '/closeouts/closeout/create',
    currentBatchDetailsCloseOut : '/closeouts/closeout/currentbatchdetails',
    soldOutPackListCloseOut : '/closeouts/closeout/soldoutpacklist/',
    updateCloseOut : '/closeouts/closeout/update',
    deleteCloseOut: '/closeouts/closeout/delete/',
    getCloseOutCal: '/closeouts/closeout/',

    // Return Ticket
    searchReturnTicket :'/returntickets/returnticket/serach/',
    scanReturnTicket :'/returntickets/returnticket/scan',
    returnTicket :'/returntickets/returnticket/create',

    // Dashboard
    getDashboardData : '/dashboards/dashboard/totalsale/',
    getDashboardChartData : '/dashboards/dashboard/graph/',

    // Bank Deposite
    getBankData : '/bankdeposites/bankdeposite/list/',
    getBankById : '/bankdeposites/bankdeposite/',
    removeBank : '/bankdeposites/bankdeposite/delete',
    updateBank :'/bankdeposites/bankdeposite/update',
    reactiveBank :'/bankdeposites/bankdeposite/reactive',
    addBank :'/bankdeposites/bankdeposite/create',

    // Reports
    getCurrentStockByGameReport : '/reports/report/currentstockbygame/',
    getreOrderLevelReport : '/reports/report/reorderlevel/',
    getActivePackbyGamesReport : '/reports/report/activatedpackbygame/',
    getExportreOrderLevelReport : '/reports/report/bankdepositeexcel/',
    getBankDepositeReport : '/reports/report/bankdeposite/',
    getReturnPackbyGame : '/reports/report/returnpackbygame/',
    getTicketReport : '/reports/report/ticket/',
    getdatshiftReport : '/reports/report/datshift/',
    getdatshiftcloseoutdetail : '/reports/report/datshiftcloseoutdetail/',
    getSalesReport : '/reports/report/sales/',
    getSalesReportByGame : '/reports/report/salesreportbygame/',
    getSalesReportByDay : '/reports/report/salesreportbygame/',
    getDetailedGameSalesSummary : '/reports/report/detailedgamesalessummary/',
    getCommission : '/reports/report/commission/',

    //Report games
    reportGames: '/games/game/dropdown/',
    getGamesByActivePackReport : '/games/game/gamesbyactivationdate/',
    getGamesByReturnDateReport : '/games/game/gamesbyreturndate/',
    getGamesByDate : '/games/game/gamesbydate/',
    
    getBatchList : '/closeouts/closeout/batchlist/',
    getBatchListWithDateSelection : '/closeouts/closeout/batchlistbydate/',
    getUserDetail : '/reports/report/userdetail/',
    getStoreDetail : '/reports/report/storedetail/',

    //Report Export
    exportCurrentStockByGameReport: '/reports/report/currentstockbygameexcel/',
    exportreOrderLevelReport: '/reports/report/reorderlevelexcel/',
    exportActivePackbyGamesReport: '/reports/report/activatedpackbygameexcel/',
    exportBankDepositeReport: '/reports/report/bankdepositeexcel/',
    exportReturnPackbyGameReport: '/reports/report/returnpackbygameexcel/',
    exportTicketReport: '/reports/report/ticketexcel/',
    exportDatshiftReport: '/reports/report/dayshiftexcel/',
    exportDatshiftcloseoutdetail: '/reports/report/dayshiftdetailsexcel/',
    exportSalesReport: '/reports/report/salesexcel/',
    exportSalesReportByGame: '/reports/report/salesreportbygameexcel/',
    exportSalesReportByDay: '/reports/report/salesreportbygameexcel/',
    exportDetailedGameSalesSummary: '/reports/report/detailedgamesalessummaryexcel/',
    exportCommission: '/reports/report/commissionexcel/',
}