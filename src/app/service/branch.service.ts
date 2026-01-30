import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BranchService {

  constructor() { }
    private branchValue = new BehaviorSubject<{ branchId: any, isClicked: boolean }>({
        branchId: '',
        isClicked: false
      });
    
      getBranchValue = this.branchValue.asObservable();
      
      setBranchValue(branchId: any, isClicked: boolean) {
        this.branchValue.next({ branchId, isClicked });
      }
}
