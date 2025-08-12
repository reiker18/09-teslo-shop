import { Component, inject, OnInit } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ProductsService } from '@productos/services/products.service';
import { ProductCarouselComponent } from "../../../productos/components/product-carousel/product-carousel.component";

@Component({
  selector: 'app-product-page',
  imports: [ProductCarouselComponent],
  templateUrl: './product-page.component.html',
  styles: ``
})
export class ProductPageComponent {
  // para tomar la ruta activa
  activatedRoute = inject(ActivatedRoute);

  productService = inject(ProductsService);

  // tomo el parámetro que esta en la url
  productIdSlug = this.activatedRoute.snapshot.params['idSlug'];

  productResource = rxResource({
    request: () => ({
      idSlug: this.productIdSlug
    }),
    loader: ( {request} ) => {
      return this.productService.getProductByIdSlug(request.idSlug)
    }
  })

}
