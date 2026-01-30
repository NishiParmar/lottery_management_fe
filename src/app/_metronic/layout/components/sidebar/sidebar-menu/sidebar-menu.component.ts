import { Component, OnInit } from '@angular/core';
import { Menu } from 'src/app/common/menu';
import { LowerMenu } from 'src/app/common/menu';
@Component({
  selector: 'app-sidebar-menu',
  templateUrl: './sidebar-menu.component.html',
  styleUrls: ['./sidebar-menu.component.scss']
})
export class SidebarMenuComponent implements OnInit {

  constructor() { }
  menus = Menu;
  ngOnInit(): void {
  
  }

}
