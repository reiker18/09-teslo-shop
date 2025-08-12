import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pagination',
  imports: [RouterLink],
  templateUrl: './pagination.component.html',
  styles: ``
})
export class PaginationComponent {

  // para saber los datos de la paginación
  pages = input(0); // si pongo la paginación y no hay paginas entonces no pongo nada en el HTML
  currentPage = input<number>(1);

  // linkedSignal me permite inicializar una signal basado en un valor (como computed)
  // pero una vez inicializada se puede trabajar como un signal normal
  activePage = linkedSignal(this.currentPage);

  // arreglo para trabajar las paginas de forma dinámica
  getPagesList = computed(() => {

    return Array.from({length: this.pages()},
      // callback para inicializar los valores
      // _ el valor no interesa, i indice
      (_, i) => i+1)
  })


}
