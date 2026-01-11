import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
    selector: '[appTwoDigitDecimaNumber]'
  })
  export class TwoDigitDecimaNumberDirective {
 
    private regex: RegExp = new RegExp(/^\d{0,20}\.?\d{0,2}$/g); 
 
    private specialKeys: Array<string> = ['Backspace', 'Tab', 'End', 'Home', 'ArrowLeft', 'ArrowRight', 'Del', 'Delete'];
  
    constructor(private el: ElementRef) {}
  
    @HostListener('keydown', ['$event'])
    onKeyDown(event: KeyboardEvent) {
      // Allow Backspace, tab, end, and home keys
      if (this.specialKeys.indexOf(event.key) !== -1) {
        return;
      }
  
      // Prevent typing '-' character
      if (event.key === '-') {
        event.preventDefault();
        return;
      }
  
      let current: string = this.el.nativeElement.value;
      const selectionStart = this.el.nativeElement.selectionStart;
      const selectionEnd = this.el.nativeElement.selectionEnd;
  
      let next: string;
      if (selectionStart !== selectionEnd) {
 
        next = current.slice(0, selectionStart) + event.key + current.slice(selectionEnd);
      } else {
 
        next = [current.slice(0, selectionStart), event.key == 'Decimal' ? '.' : event.key, current.slice(selectionStart)].join('');
      }
  
      if (next && !String(next).match(this.regex)) {
        event.preventDefault();
      }
  
      if (next.length > 20) {  
        this.el.nativeElement.value = '';  
        this.el.nativeElement.dispatchEvent(new Event('input')); 
      }
    }
  }