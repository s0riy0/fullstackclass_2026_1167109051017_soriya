import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HistoryItem, HistoryList } from './history-list/history-list';

@Component({
  selector: 'app-root',
  imports: [FormsModule, HistoryList],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  num1 = signal('');
  operator = signal('');
  num2 = signal('');

  errorMessage = signal('');

  history = signal<HistoryItem[]>([]);

  private nextId = 1;

  calculate() {
    this.errorMessage.set('');

    const aText = this.num1().trim();
    const bText = this.num2().trim();
    const op = this.operator().trim();

    if (aText === '' || bText === '' || op === '') {
      this.errorMessage.set('กรุณากรอกข้อมูลให้ครบทั้ง 3 ช่อง');
      return;
    }

    const a = Number(aText);
    const b = Number(bText);

    if (Number.isNaN(a) || Number.isNaN(b)) {
      this.errorMessage.set('ตัวแปรที่ 1 และ 2 ต้องเป็นตัวเลข');
      return;
    }

    let result: number;

    switch (op) {
      case '+':
        result = a + b;
        break;
      case '-':
        result = a - b;
        break;
      case '*':
        result = a * b;
        break;
      case '/':
        if (b === 0) {
          this.errorMessage.set('ไม่สามารถหารด้วย 0 ได้');
          return;
        }
        result = a / b;
        break;
      default:
        this.errorMessage.set('Operator ต้องเป็น +, -, * หรือ / เท่านั้น');
        return;
    }

    const newItem: HistoryItem = {
      id: this.nextId++,
      expression: `${a} ${op} ${b} = ${result}`,
    };

    this.history.update((list) => [...list, newItem]);
  }
}
