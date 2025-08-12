import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '@productos/interfaces/product.interface';
import { ProductImagePipe } from '@productos/pipes/producto-image.pipe';

@Component({
  selector: 'product-table',
  imports: [ProductImagePipe, RouterLink, CurrencyPipe],
  templateUrl: './product-table.component.html',
  styles: ``
})
export class ProductTableComponent {

  products = input.required<Product[]>();


}
