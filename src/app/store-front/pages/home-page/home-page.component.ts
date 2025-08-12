import { Component, inject } from '@angular/core';
import { ProductCardComponent } from '@productos/components/product-card/product-card.component';
import { ProductsService } from '@productos/services/products.service';
//import { ProductCardComponent } from '../../../productos/components/product-card/product-card.component';

import { rxResource } from '@angular/core/rxjs-interop'
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { PaginationService } from '@shared/components/pagination/pagination.service';



@Component({
  selector: 'app-home-page',
  imports: [ProductCardComponent, PaginationComponent],
  templateUrl: './home-page.component.html',
  styles: ``
})
export class HomePageComponent {

  productsService = inject(ProductsService);
  paginationService = inject(PaginationService)




  /* activatedRoute = inject(ActivatedRoute);

  // toSignal espera un observable, puedo inicializar mediante initialValue con valores especificos
  currentPage = toSignal(
    this.activatedRoute.queryParamMap.pipe(
      // uso esta notación params => (params.get('page') para que me regrese
      // inmediatamente el parametro page
      map( params => (params.get('page') ? +params.get('page')! : 1)),
      map( page => (isNaN(page)? 1:page))
    ),
    {
      initialValue: 1,
    }
  );
 */


  productsResource = rxResource({
    // resto 1 porque la primera pagina es cero (0)
    request: () => ({ page: this.paginationService.currentPage() - 1}),
    loader: ({ request }) => {
      return this.productsService.getProducts({
        offset: request.page * 9
      });
    }
  })

}
