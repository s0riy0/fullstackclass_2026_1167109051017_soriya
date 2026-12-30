import { Component, input } from '@angular/core';

export interface HistoryItem {
  id: number;
  expression: string;
}

@Component({
  selector: 'app-history-list',
  templateUrl: './history-list.html',
  styleUrl: './history-list.scss',
})
export class HistoryList {
  items = input.required<HistoryItem[]>();
}
