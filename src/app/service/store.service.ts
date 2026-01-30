import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StoreService {

  constructor() { }
   private storeValue = new BehaviorSubject<{ storeId: any | null, isClicked: boolean }>({
      storeId: null,
      isClicked: false
    });
  
    getStoreValue = this.storeValue.asObservable();
    
    setStoreValue(storeId: any | null, isClicked: boolean) {
      this.storeValue.next({ storeId, isClicked });
    }
}
