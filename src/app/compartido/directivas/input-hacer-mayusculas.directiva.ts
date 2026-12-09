import { Directive, ElementRef, HostListener, Renderer2 } from "@angular/core";

@Directive({
    selector: 'input[mayusculas], textarea[mayusculas]'
})
export class InputHacerMayusculas {
    constructor(
        private elemento: ElementRef<HTMLInputElement | HTMLTextAreaElement>,
        private renderer: Renderer2
    ) {}

    @HostListener('input')
    transformarMayusculas(): void {
        const valor = this.elemento.nativeElement.value.toUpperCase();
        this.renderer.setProperty(this.elemento.nativeElement, 'value', valor);
    }
}