import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Product } from '@productos/interfaces/product.interface';
import { ProductCarouselComponent } from "@productos/components/product-carousel/product-carousel.component";
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormUtils } from '@utils/form-utils';
import { FormErrorLabelComponent } from '@shared/components/form-error-label/form-error-label.component';
import { ProductsService } from '@productos/services/products.service';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'product-details',
  imports: [ProductCarouselComponent, ReactiveFormsModule, FormErrorLabelComponent],
  templateUrl: './product-details.component.html',
  styles: ``
})
export class ProductDetailsComponent implements OnInit{
  producto = input.required<Product>();

  router = inject(Router);
  fb = inject(FormBuilder);

  productService = inject(ProductsService);
  wasSave = signal(false);

  // creo como una propiedad tradicional porque no se va a cambiar
  imageFileList: FileList|undefined = undefined;
  tempImages = signal<string[]>([]);

  // computed signal para agregar una vista previa de las imagenes que se van a
  // al carrousel de las imagenes actuales del producto
  imagesToCarousel = computed(() => {

    //esparso (...) los arreglos para generar uno nuevo con los
    // dos conjuntos de imagenes
    const currentProductImages = [...this.producto().images, ...this.tempImages()];

    return currentProductImages;
  });

  /* ya que el producto es un input requerido se podria inicializar el valor de title
    de la siguiente manera  title: [this.producto.value().tittle, [Validators.required]]*/
  productForm = this.fb.group({
    title: ['', [Validators.required]],
    description: ['', [Validators.required]],

    // ya que el slug es una propiedad que voy a poner en la URL no puede llevar espacios
    // ni caracteres especiales para evitar problemas se usa una expresión regular
    // que valida cuales caracteres se pueden ingresar
    slug: ['', [Validators.required, Validators.pattern(FormUtils.slugPattern)]],
    price: [0, [Validators.required,Validators.min(0)]],
    stock: [0, [Validators.required,Validators.min(0)]],
    sizes: [['']],
    images: [[]],
    tags: [''],
    // uso /men|women|kid|unisex/ para especificar que los unicos valores que acepta
    // son lo que definí
    gender: ['men', [Validators.required, Validators.pattern(/men|women|kid|unisex/)]]

  });

  sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  ngOnInit(): void {
    this.setFormValue(this.producto() as any);
  }

  // Partial indica que todos los valores pueden ser opcionales
  // revisar documentación de angular para referencias
  setFormValue( formLike: Partial<Product>){
    // tambien se puede usar
    // this.productForm.reset(formLike as any);

    // patchValue también sirve para establecer un valor
    this.productForm.patchValue(formLike as any);
    this.productForm.patchValue({ tags: formLike.tags?.join(',') });

  }

  onSizeClicked(size: string){

    // arreglo de tallas actuales basadas en el arreglo original del formulario
    // que usare para hacer las modificaciones
    const currentSizes = this.productForm.value.sizes ?? [];

    if(currentSizes.includes(size)){
      currentSizes.splice(currentSizes.indexOf(size),1);
    }else{
      currentSizes.push(size);
    }

    // actualizo el arreglo del formulario con el arreglo modificado
    this.productForm.patchValue({ sizes: currentSizes });
  }

  async onSubmit(){
    //console.log(this.productForm.value);
    const isValid = this.productForm.valid;

    // hago esto para verificar que todos los campos tengan todo lo que necesitan
    // para ser validos
    this.productForm.markAllAsTouched();

     if(!isValid) return;
    const formValue = this.productForm.value;

     // productLike: Partial significa que es un producto con todas sus properties
    // opcionales
    const productLike: Partial<Product> = {
      // hago un spread (...) del formulario para que sea mas fácil de trabajar
      ...(formValue as any),
      tags: formValue.tags
        ?.toLowerCase()
        .split(',')
        .map((tag) => tag.trim()) ?? [],
    }

    //console.log({productLike});

    if(this.producto().id === 'new'){
      //crear producto

      // firstValueFrom -> recibe un Observable y regresa una promesa cuando tiene un valor

      const product = await firstValueFrom(
        this.productService.createProduct(productLike, this.imageFileList)
      );
      this.router.navigate(['/admin/products', product.id]);
      /* this.productService.createProduct(productLike).subscribe( product => {
        console.log('Producto creado');
        this.router.navigate(['/admin/products', product.id]);
      }); */
    }else{
      await firstValueFrom(
        this.productService.updateProduct(this.producto().id, productLike, this.imageFileList)
      )
      /* this.productService.updateProduct(this.producto().id, productLike).subscribe(
        producto => {
          console.log('Producto actualizado');

        }
      ) */
    }

    this.wasSave.set(true);
    setTimeout(() => {
      this.wasSave.set(false);
    }, 3000);

  };

  // metodos para manejar las imagenes que se subiran
  onFilesChanged( event: Event){

    const fileList = (event.target as HTMLInputElement).files;

    // imageFileList es el objeto que usare para guardar las imagenes en el servidor
    this.imageFileList = fileList ?? undefined;

    // genero url's que puedo usar inmediatamente en el navegador
    //  usare estos url para el carrousel
    const imageUrls = Array.from(fileList ?? []).map(
      (file) => URL.createObjectURL(file)
    )

    this.tempImages.set(imageUrls);

  }

}
