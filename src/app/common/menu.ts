import { SiteRoutes } from "./site-route"
import { Permission } from 'src/app/common/constant';

export const Menu =
	[
		{
			name: 'Dashboard',
			icon: 'element-11',
			navigation: SiteRoutes.dashboard,
			value: 0,
			permission: ''
		},
		{
			name: 'Inventory',
			icon: 'devices',
			navigation: SiteRoutes.inventory,
			value: 1,
			permission: Permission.INVENTORY
		},
		{
			name: 'Active Packs',
			icon: 'courier',
			navigation: SiteRoutes.activePacks,
			value: 2,
			permission: Permission.ACTIVEPACKS
		},
		{
			name: 'Close Out',
			icon: 'toggle-off',
			navigation: SiteRoutes.closeOut,
			value: 3,
			permission: Permission.CLOSEOUT,
		},
		{
			name: 'Reports',
			icon: 'file-sheet',
			navigation: SiteRoutes.reports,
			value: 4,
			permission: Permission.REPORT
		}, 
		{
			name: 'Return Ticket',
			icon: 'file-deleted',
			navigation: SiteRoutes.returnTicket,
			value: 5,
			permission: Permission.RETURNTICKET
		},
		
		{
			name: 'Games',
			icon: 'tablet',
			navigation: SiteRoutes.games,
			value: 7,
			permission: Permission.GAME
		},
		{
			name: 'Bank Deposit',
			icon: 'bank',
			navigation: SiteRoutes.bankDeposit,
			value: 8,
			permission: Permission.BANKDEPOSITE,
		},
		{
			name: 'Store',
			icon: 'shop',
			navigation: SiteRoutes.store,
			value: 9,
			permission: Permission.STORE
		},
		{
			name: 'Branch',
			icon: 'shop',
			navigation: SiteRoutes.branch,
			value: 12,
			permission: Permission.BRANCH
		},
		{
			name: 'User Management',
			icon: 'profile-user',
			value: 13,
			subMenu :[
				{
					name: 'Employee',
					icon: 'profile-user',
					navigation: SiteRoutes.employee,
					value: 6,
					permission: Permission.EMPLOYEE
				},
				{
					name: 'Store Admin',
					icon: 'abstract-25',
					navigation: SiteRoutes.storeAdmin,
					value: 10,
					permission: Permission.STOREADMIN
				},
				{
					name: 'Branch Admin',
					icon: 'address-book',
					navigation: SiteRoutes.branchAdmin,
					value: 11,
					permission: Permission.BRANCHADMIN
				},
			]
		},
		
		
]

export const LowerMenu =
	[
		{
			name: 'Setting',
			icon: 'setting-2',
			navigation: SiteRoutes.setting,
			value: 0
		},
		{
			name: 'LogOut',
			icon: 'exit-right',
			navigation: SiteRoutes.login,
			value: 1
		},
	]