import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-card-large',
  standalone: true,
  imports: [],
  templateUrl: './card-large.component.html',
  styleUrl: './card-large.component.scss'
})
export class CardLargeComponent {
  @Input() content!: string; // Receiving data from Parent
  @Input() title!: string; // Receiving data from Parent
  @Input() buttonName!: string; // Receiving data from Parent
  @Input() image!: string; // Receiving data from Parent
  @Input() navigateTo!: string; // Receiving data from Parent
  constructor(private router: Router,){

  }

  navigate(routes:string){
    this.router.navigate([routes]);
  }
}
