import { Pipe, PipeTransform } from '@angular/core';
import { environment } from 'src/environments/environment';

const env = environment.baseUrl;

@Pipe({
  name: 'productImage'
})

export class ProductImagePipe implements PipeTransform {
  transform(value: null | string | string[], ...args: any[]): string | string[]{
    /* mi implementacioón
    if(value[0].length > 0 && value[1].length > 0) return `${env}/files/product/${value[0]}`;
    if(value.length > 0 ) return `${env}/files/product/${value}`;
    return './assets/images/no-image-jpg';
    */

    if(value === null){
      return './assets/images/no-image.jpg';
    }

    // esta condicion es para evaluar las url de las imagenes que se van a subir al servidor
    // evaluo el type porque también puede llegar un arreglo de string
    if(typeof value === 'string' && value.startsWith('blob:')){
      return value;
    }

    if(typeof value === 'string'){
      return `${env}/files/product/${value}`;
    }
    const image = value[0];
    if(!image){ return './assets/images/no-image.jpg'; }

    return `${env}/files/product/${image}`;
  }
}
