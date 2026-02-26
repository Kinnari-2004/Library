import { Directive, ElementRef, HostListener, Input } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  standalone: true
})
export class HighlightDirective {
  @Input() appHighlight = '#fff3e0';

  constructor(private el: ElementRef<HTMLElement>) {}

  @HostListener('mouseenter') onEnter(): void {
    this.el.nativeElement.style.boxShadow = `0 0 0 3px ${this.appHighlight}`;
    this.el.nativeElement.style.backgroundColor = this.appHighlight;
  }

  @HostListener('mouseleave') onLeave(): void {
    this.el.nativeElement.style.boxShadow = '';
    this.el.nativeElement.style.backgroundColor = '';
  }
}
