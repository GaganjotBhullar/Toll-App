import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FileData {
  private fileData:any=null;
  setData(data:any){
    this.fileData=data;
  }
  getData(){
    return this.fileData;
  }
  clearData(){
    this.fileData=null;
  }
}
