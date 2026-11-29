import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, catchError, map, of, startWith, switchMap } from 'rxjs';
import { CategoriaService } from '../../core/categoria.service';
import { Categoria, Producto } from '../../core/modelos';
import { ProductoService } from '../../core/producto.service';

interface Carga<T> {
  datos: T[];
  cargando: boolean;
  error: string;
}

const cargaInicial = { datos: [], cargando: true, error: '' };

@Component({
  selector: 'app-producto-lista',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './producto-lista.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductoListaComponent {
  private readonly productos = inject(ProductoService);
  private readonly categorias = inject(CategoriaService);
  private readonly seleccion = new BehaviorSubject<number | null>(null);

  protected readonly catalogo = toSignal(
    this.seleccion.pipe(
      switchMap((id) =>
        this.productos.listar(id).pipe(
          map((datos): Carga<Producto> => ({ datos, cargando: false, error: '' })),
          catchError(() => of({
            datos: [], cargando: false, error: 'No se pudieron cargar los productos.',
          })),
          startWith(cargaInicial),
        ),
      ),
    ),
    { initialValue: cargaInicial },
  );

  protected readonly opciones = toSignal(
    this.categorias.listar().pipe(
      map((datos): Carga<Categoria> => ({ datos, cargando: false, error: '' })),
      catchError(() => of({
        datos: [], cargando: false, error: 'No se pudieron cargar las categorías del filtro.',
      })),
    ),
    { initialValue: cargaInicial },
  );

  protected filtrar(valor: string): void {
    this.seleccion.next(valor === '' ? null : Number(valor));
  }

  protected reintentar(): void {
    this.seleccion.next(this.seleccion.value);
  }
}
