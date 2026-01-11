import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[appFourDigitDirective]'
})
export class FourDigitDirective {

  private regex: RegExp = /^[0-9]{0,4}$/;

  private specialKeys: string[] = [
    'Backspace', 'Tab', 'End', 'Home', 'ArrowLeft', 'ArrowRight', 'Delete'
  ];

  constructor(private el: ElementRef<HTMLInputElement>) { }

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    const input = this.el.nativeElement;

    if (this.specialKeys.includes(event.key)) {
      return;
    }

    if (!/^[0-9]$/.test(event.key)) {
      event.preventDefault();
      return;
    }

    const currentValue = input.value;
    const selectionStart = input.selectionStart ?? 0;
    const selectionEnd = input.selectionEnd ?? 0;

    // Construir el nuevo valor propuesto
    const nextValue =
      currentValue.slice(0, selectionStart) +
      event.key +
      currentValue.slice(selectionEnd);

    if (!this.regex.test(nextValue)) {
      event.preventDefault();
    }
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent) {
    const pasteData = event.clipboardData?.getData('text') ?? '';
    if (!this.regex.test(pasteData)) {
      event.preventDefault();
    }
  }
}