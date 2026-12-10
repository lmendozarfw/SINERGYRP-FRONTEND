import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, OnInit, output } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { PIcon } from '@primeicons/angular';

@Component({
    selector: 'app-buscador',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [ReactiveFormsModule, IconField, InputIcon, PIcon],
    template: `
        <p-iconfield iconPosition="left">
            <p-inputicon>
                <svg pIcon="search" [size]="16"></svg>
            </p-inputicon>
            <input
                pInputText
                [formControl]="control"
                type="text"
                class="ds-input pl-10!"
                [placeholder]="placeholder()"
                [attr.aria-label]="placeholder()"
            />
    </p-iconfield>
    `,
    styles: [`
        :host {
            display: block;
            width: 100%;
        }    
    `]
})
export class SearchInputComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);

    readonly placeholder = input('Buscar...');
    readonly tiempoEsperaMs = input(400);
    readonly buscar = output<string>();

    readonly control = new FormControl('', { nonNullable: true });
    readonly value = toSignal(this.control.valueChanges, { initialValue: '' });

    ngOnInit(): void {
        this.control.valueChanges
            .pipe(debounceTime(this.tiempoEsperaMs()), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
            .subscribe((value) => this.buscar.emit(value.trim()));
    }

    clear(): void {
        this.control.setValue('');
        this.buscar.emit('');
    }
}
