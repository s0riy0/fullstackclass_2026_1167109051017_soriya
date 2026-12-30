import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should calculate and append results to history list', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    await fixture.whenStable();

    app.num1.set('1');
    app.operator.set('+');
    app.num2.set('1');
    app.calculate();

    app.num1.set('2');
    app.operator.set('+');
    app.num2.set('3');
    app.calculate();

    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const items = Array.from(compiled.querySelectorAll('.history-item')).map(
      (el) => el.textContent?.trim(),
    );

    expect(items).toEqual(['1 + 1 = 2', '2 + 3 = 5']);
  });

  it('should show error on division by zero', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.num1.set('10');
    app.operator.set('/');
    app.num2.set('0');
    app.calculate();

    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.error')?.textContent).toContain('0');
  });
});
