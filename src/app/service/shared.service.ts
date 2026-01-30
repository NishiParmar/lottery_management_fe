import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ 
    providedIn: 'root' 
})
export class SharedService {

    private dropdownvalue = new BehaviorSubject<any>(null);
    getDropdownValue = this.dropdownvalue.asObservable();

    setDropdownValue(value: any) {
    this.dropdownvalue.next(value);
    }

    private storeUpdate = new BehaviorSubject<any>(null);
    getUpdateStoreList = this.storeUpdate.asObservable();

    setUpdateStoreList(value: any,id:any) {
    this.storeUpdate.next(value);
    }
}