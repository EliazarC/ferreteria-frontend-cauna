import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, finalize, forkJoin, map, of, switchMap } from 'rxjs';
import { CategoriaService } from '../../core/categoria.service';
import { Categoria, ErrorApi, ProductoRequest, UNIDADES, Unidad } from '../../core/modelos';
import { ProductoService } from '../../core/producto.service';

function textoObligatorio(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim().length === 0 ? { required: true } : null;
}

function precioDecimal(control: AbstractControl<number | null>): ValidationErrors | null {
  const valor = control.value;
  return valor !== null && Number(valor.toFixed(2)) !== valor ? { decimales: true } : null;
}

function stockEntero(control: AbstractControl<number | null>): ValidationErrors | null {
  return control.value !== null && !Number.isInteger(control.value) ? { entero: true } : null;
}

@Component({
  selector: 'app-producto-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './producto-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductoFormComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productos = inject(ProductoService);
  private readonly categorias = inject(CategoriaService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  private readonly id = signal<number | null>(null);
  protected readonly editando = computed(() => this.id() !== null);
  protected readonly opciones = signal<Categoria[]>([]);
  protected readonly cargando = signal(true);
  protected readonly errorCarga = signal('');
  protected readonly guardando = signal(false);
  protected readonly aviso = signal('');
  protected readonly unidades = UNIDADES;
  private readonly erroresApi = signal<NonNullable<ErrorApi['campos']>>({});

  protected readonly form = this.fb.group({
    codigo: this.fb.nonNullable.control('', [textoObligatorio, Validators.maxLength(15)]),
    nombre: this.fb.nonNullable.control('', [textoObligatorio, Validators.maxLength(100)]),
    unidad: this.fb.control<Unidad | null>(null, Validators.required),
    descripcion: this.fb.nonNullable.control('', [textoObligatorio, Validators.maxLength(100)]),
    precio: this.fb.control<number | null>(null, [
      Validators.required, Validators.min(0.01), Validators.max(99_999_999.99), precioDecimal,
    ]),
    stock: this.fb.control<number | null>(null, [
      Validators.required, Validators.min(0), Validators.max(9_999_999_999), stockEntero,
    ]),
    categoriaId: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
  });

  constructor() {
    this.route.paramMap.pipe(
      switchMap((params) => {
        const parametro = params.get('id');
        const id = parametro === null ? null : Number(parametro);
        this.id.set(id);
        this.cargando.set(true);
        this.errorCarga.set('');
        this.aviso.set('');
        this.erroresApi.set({});
        this.form.reset();

        if (id !== null && (!Number.isSafeInteger(id) || id < 1)) {
          return of({ error: 'El identificador del producto es inválido.' } as const);
        }

        return forkJoin({
          categorias: this.categorias.listar(),
          producto: id === null ? of(null) : this.productos.obtener(id),
        }).pipe(
          map((resultado) => ({ resultado } as const)),
          catchError((error: unknown) => of({
            error: this.leerError(error)?.mensaje ?? 'No se pudo cargar el formulario.',
          } as const)),
        );
      }),
      takeUntilDestroyed(),
    ).subscribe((estado) => {
      this.cargando.set(false);
      if ('error' in estado) {
        this.errorCarga.set(estado.error);
        return;
      }
      this.opciones.set(estado.resultado.categorias);
      if (estado.resultado.producto) {
        this.form.patchValue(estado.resultado.producto);
      }
    });
  }

  protected guardar(): void {
    if (this.guardando() || this.cargando() || this.errorCarga()) {
      return;
    }
    this.aviso.set('');
    this.erroresApi.set({});
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    const { codigo, nombre, unidad, precio, stock, descripcion, categoriaId } = this.form.getRawValue();
    if (unidad === null || precio === null || stock === null || categoriaId === null) {
      return;
    }
    const datos: ProductoRequest = {
      codigo: codigo.trim(), nombre: nombre.trim(), unidad, precio, stock, descripcion:descripcion.trim(),  categoriaId,
    };
    const id = this.id();
    const operacion = id === null ? this.productos.registrar(datos) : this.productos.editar(id, datos);

    this.guardando.set(true);
    operacion.pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.guardando.set(false)),
    ).subscribe({
      next: () => void this.router.navigate(['/productos']),
      error: (error: unknown) => {
        const respuesta = this.leerError(error);
        if (respuesta?.status === 400 && respuesta.campos) {
          this.erroresApi.set(respuesta.campos);
        }
        this.aviso.set(respuesta?.mensaje ?? 'No se pudieron guardar los cambios. Reintenta.');
      },
    });
  }

  protected limpiarError(campo: keyof ProductoRequest): void {
    if (this.erroresApi()[campo]) {
      this.erroresApi.update((errores) => ({ ...errores, [campo]: undefined }));
    }
  }

  protected mensajeCampo(campo: keyof ProductoRequest): string {
    const remoto = this.erroresApi()[campo];
    if (remoto) {
      return remoto;
    }

    const control = this.form.controls[campo];
    if (!control.touched || !control.errors) {
      return '';
    }
    if (control.hasError('required')) {
      return 'Este campo es obligatorio.';
    }
    if (control.hasError('maxlength')) {
      return campo === 'codigo' ? 'Usa hasta 15 caracteres.' : 'Usa hasta 100 caracteres.';
    }
    if (campo === 'precio') {
      return 'Ingresa un precio mayor a cero de hasta 8 enteros y 2 decimales.';
    }
    if (campo === 'stock') {
      return 'Ingresa un entero de 0 a 9 999 999 999.';
    }
    return 'Selecciona una categoría válida.';
  }

  private leerError(error: unknown): ErrorApi | null {
    if (error instanceof HttpErrorResponse && typeof error.error?.mensaje === 'string') {
      return error.error as ErrorApi;
    }
    return null;
  }

}
