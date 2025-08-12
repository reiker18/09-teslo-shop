import { A11yEvents } from './../../../../../node_modules/swiper/types/modules/a11y.d';
import { AfterViewInit, Component, ElementRef, input, OnChanges, SimpleChanges, viewChild } from '@angular/core';

// import Swiper JS
import Swiper from 'swiper';
// import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Navigation, Pagination } from 'swiper/modules';
import { ProductImagePipe } from "../../pipes/producto-image.pipe";

@Component({
  selector: 'product-carousel',
  imports: [ProductImagePipe],
  templateUrl: './product-carousel.component.html',
  styles: `
    .swiper{
      width: 100%;
      height: 500px;
    }
  `
})
export class ProductCarouselComponent implements AfterViewInit, OnChanges {

  images = input.required<string[]>();
  swiperDiv = viewChild.required<ElementRef>('swiperDiv');

  swiper: Swiper | undefined = undefined;

  ngOnChanges(changes: SimpleChanges): void {
    if(changes['images'].firstChange){ return; }

    // verifico si tiene un valor
    if(!this.swiper) { return; }

    this.swiper.destroy(true, true);

    // selecciono por la clase el elemento html
    const paginationEl: HTMLDivElement =
      this.swiperDiv().nativeElement?.querySelector('.swiper-pagination');
    paginationEl.innerHTML = '';

    // obligo a esperar 200 milesimas de segundo para que al reconstruir
    // el doom se vean visualmente los campo a los puntos de navegación del swiper
    setTimeout(() => {
      this.swiperInit();
    }, 200);

  }

  ngAfterViewInit(): void {
    this.swiperInit();

  }

  swiperInit(){
    const element = this.swiperDiv().nativeElement;

    // si no existe elemento
    if(!element) return;

    this.swiper = new Swiper(element, {
      // Optional parameters
      direction: 'horizontal',
      loop: true,

      modules:[
        Navigation, Pagination
      ],

      // If we need pagination
      pagination: {
        el: '.swiper-pagination',
      },

      // Navigation arrows
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      },

      // And if we need scrollbar
      scrollbar: {
        el: '.swiper-scrollbar',
      },
    });
  }

}
