import { Component } from '@angular/core';
import { FileData } from '../../services/file-data';
import { CommonModule } from '@angular/common';
import * as XLSX from 'xlsx';
import moment from 'moment';

@Component({
  selector: 'app-analysis',
  imports: [CommonModule],
  templateUrl: './analysis.html',
  styleUrls: ['./analysis.css']
})
export class Analysis {
  excelData: any[] = [];
  uniqueNumberPlates: string[] = [];
  totalBuses: number = 0;
  totalAmount: number = 0;
  selectedPlate: string | null = null;
  selected_Plate_Toll: string[] = [];
  selectedToll: string | null = null;
  tollTransactions: any[] = [];
  totalRefund: number = 0;
  constructor(private fileData: FileData) { }

  ngOnInit(): void {

    this.excelData = this.fileData.getData() || [];
    console.log('Data received in analysis');
    this.uniqueNumberPlates = this.excelData.length
      ? [...new Set(this.excelData.map(row => row.VEHICLENO))]
        .sort((a, b) => a.localeCompare(b))
      : [];

    this.totalBuses = this.uniqueNumberPlates.length;
    this.totalAmount = this.excelData.reduce(
      (sum, row) => sum + Number(row['AMOUNT IN RS'] || 0), 0
    );
    this.totalRefund = 0;
    this.uniqueNumberPlates.forEach(plate => {
      const plateTx = this.excelData
        .filter(row => row.VEHICLENO === plate)
        .map(row => {
          row.
            __fullDateTime = this.extractDateTime(row['VEHICLETRANSACTIONAT']);
          return row;
        })
        .sort((a, b) => new Date(a.__fullDateTime).getTime() - new Date(b.__fullDateTime).getTime());

      this.calculateRefunds(plateTx, true);

    });
  }

  selectPlate(plate: string): void {
    if (!this.excelData || !this.excelData.length) {
      console.log('No excel data loaded yet.');
      return;
    }
    this.selectedPlate = plate;
    this.selectedToll = null;
    this.tollTransactions = [];
    this.selected_Plate_Toll = [
      ...new Set(
        this.excelData
          .filter(row => row.VEHICLENO === plate)
          .map(row => this.extractTollName(row['VEHICLETRANSACTIONAT']))
      )
    ];
    if (this.selected_Plate_Toll.length > 0) {
      this.selectToll(this.selected_Plate_Toll[0]);
    }
  }

  selectToll(toll: string): void {
    this.selectedToll = toll;
    let transactions = this.excelData.filter(
      row =>
        row.VEHICLENO === this.selectedPlate &&
        this.extractTollName(row['VEHICLETRANSACTIONAT']) === toll
    )
      .map(row => {
        if (!row.__fullDateTime) {
          row.__fullDateTime = this.extractDateTime(row['VEHICLETRANSACTIONAT']);
        }
        return row;
      })
      .sort((a, b) => {
        const dateA = new Date(a.__fullDateTime);
        const dateB = new Date(b.__fullDateTime);
        return dateA.getTime() - dateB.getTime();
      })
    this.tollTransactions = this.calculateRefunds(transactions, false);

  }

  private extractTollName(tollEntry: string): string {
    if (!tollEntry) return '';
    const parts = tollEntry.split('-');
    return parts.length > 2 ? parts[1].trim() : tollEntry;
  }

  private extractDateTime(tollEntry: string): string {
    if (!tollEntry) return '';
    const parts = tollEntry.split('-');
    if (parts.length >= 5) {
      const day = parts[2].trim();
      const month = parts[3].trim();
      let yearAndTime = parts[4].trim();

      const parsed = moment(`${day}-${month}-${yearAndTime}`, ["DD-MMM-YYYY hh:mm a", "DD-MMM-YYYY hh.mmss a"]);
      return parsed.isValid() ? parsed.format("YYYY-MM-DD HH:mm:ss") : tollEntry;
    }
    return tollEntry;
  }

  private calculateRefunds(transactions: any[], updateGlobal = false): any[] {
    let prevTx: any = null;
    return transactions.map(tx => {
      tx.__status = 'normal';
      if (prevTx) {
        const sameToll =
          this.extractTollName(tx['VEHICLETRANSACTIONAT']) ===
          this.extractTollName(prevTx['VEHICLETRANSACTIONAT']);

        if (sameToll) {
          const diffHours =
            (new Date(tx.__fullDateTime).getTime() -
              new Date(prevTx.__fullDateTime).getTime()) /
            (1000 * 60 * 60);

          if (
            diffHours > 0 &&
            diffHours <= 24 &&
            tx['AMOUNT IN RS'] === prevTx['AMOUNT IN RS'] && prevTx.__status !== 'refund'
          ) {
            tx.__status = 'refund';
            tx.__refundAmount = tx['AMOUNT IN RS'];

            if (updateGlobal) {
              this.totalRefund += tx.__refundAmount;

            }

          }
        }
      }
      prevTx = tx;
      return tx;
    });
  }

  downloadReport(): void {
    const refundData = this.excelData
      .filter(row => row.__status === 'refund')
      .map(row => ({
        VehicleNo: row.VEHICLENO,
        Toll: this.extractTollName(row['VEHICLETRANSACTIONAT']),
        Amount: row['AMOUNT IN RS'],
        DateTime: row.__fullDateTime,
        Refund: row.__refundAmount
      }));
    if (refundData.length === 0) {
      alert("No refunds found to export!");
      return;
    }
    const ws = XLSX.utils.json_to_sheet(refundData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Refund Report');
    XLSX.writeFile(wb, 'Refund_Report.xlsx');
  }
}