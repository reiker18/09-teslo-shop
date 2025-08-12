import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '@auth/interfaces/user.interface';
import { Gender, Product, ProductsResponse } from '@productos/interfaces/product.interface';
import { delay, forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { environment } from 'src/environments/environment';

const baseUrl = environment.baseUrl;

interface Options {
  limit? : number;
  offset? : number;
  gender? : string;
}

const emptyProduct: Product = {
  id: 'new',
  title: '',
  price: 0,
  description: '',
  slug: '',
  stock: 0,
  sizes: [],
  gender: Gender.Kid,
  tags: [],
  images: [],
  user: {} as User
}

@Injectable({providedIn: 'root'})
export class ProductsService {
  constructor() { }

  private http  = inject(HttpClient);

  private productsCache = new Map<string, ProductsResponse>();
  private productCache = new Map<string, Product>

  getProducts(option : Options): Observable<ProductsResponse>{

    const { limit = 10, offset = 0, gender = ''} = option;

    //llave única que voy a guardar en el cache
    const key = `${limit}-${offset}-${gender}`;
    if( this.productsCache.has(key)){
      //
      return of(this.productsCache.get(key)!)
    }

    return this.http.get<ProductsResponse>(`${baseUrl}/products`, {
      params: {
        limit: limit,
        offset: offset,
        gender: gender,
      }
    })
      .pipe(
        tap( res => console.log(res)),
        tap( (resp) => this.productsCache.set(key, resp))
      )

  }

  getProductByIdSlug( idSlug: string): Observable<Product>{
    if(this.productCache.has(idSlug)){
      // agrego ! para decir que siempre va a venir data
      return of(this.productCache.get(idSlug)!);
    }

    return this.http.get<Product>(`${baseUrl}/products/${idSlug}`)
      .pipe(
        //delay(2000),
        tap((resp) => this.productCache.set(idSlug, resp))
      );
  }

  getProductById( id: string): Observable<Product>{

    if(id === 'new'){
      return of(emptyProduct)
    }

    if(this.productCache.has(id)){
      // agrego ! para decir que siempre va a venir data
      return of(this.productCache.get(id)!);
    }

    return this.http.get<Product>(`${baseUrl}/products/${id}`)
      .pipe(
        //delay(2000),
        tap((resp) => this.productCache.set(id, resp))
      );
  }

  //metodo para guardar información en la base de datos
  // uso el id como parametro de entrada en la función porque quiero estar
  // seguro que tengo ese valor, aunque ese valor podría estar dentro de
  // productLike dado que es Partial todos sus atributos son opcionales
  updateProduct(
    id:string,
    productLike: Partial<Product>,
    imageFileList?: FileList
  ):Observable<Product>{

    const currentImages = productLike.images ?? [];

    return this.uploadImages(imageFileList)
      .pipe(
        // transformo la imagesNames en un nuevo objeto ({})
        map( imageNames => ({
          ...productLike,
          images: [...currentImages, ...imageNames]
        }) ),
        // switchMap() -> toma el resultados de un observable y me permite
        // generar un observable basado en el resultado anterior
        // es como un encadenamiento de observables
        switchMap( (updatedProduct) => {
          return this.http.patch<Product>(`${baseUrl}/products/${id}`, updatedProduct)
        }),
        tap( (product ) => this.updateProductCache(product))
      )

    /* // el primer argumento de un petición path es la URL, el segundo argumento
    // el objeto que quiero mandar en la petición osea el body en este caso productLike
    return this.http.patch<Product>(`${baseUrl}/products/${id}`, productLike)
      .pipe(
        // solo actualizo el cache después de una actualización exitosa
        tap( (product ) => this.updateProductCache(product))
      )
    */
  }

  createProduct(productLike: Partial<Product>, imageFileList?: FileList): Observable<Product>{
    return this.http.post<Product>(`${baseUrl}/products`, productLike)
      .pipe(
        tap( (product ) => this.updateProductCache(product))
      );
  }

  updateProductCache(product: Product){
    const productID = product.id;

    this.productCache.set(productID, product);

    // recorro el cache de productos para saber cual es el que tengo que actualizar
    this.productsCache.forEach( productResponse => {
      productResponse.products = productResponse.products.map((currentProduct) => {
        return currentProduct.id === productID ? product : currentProduct
      })
    })

  }

  // metodos que toma un FileList y lo envie al backend


  uploadImages(images? : FileList):Observable<string[]>{
    if(!images) return of([]);

    // creo un arreglo de observables y tareas de carga para esperar a
    // que todas terminen y después seguir con el siguiente paso
    const uploadObservables = Array.from(images).map(
      (imageFile) =>
        this.uploadImage(imageFile)
    );

    // uso forkJoin para esperar a que todos los observables emitan un valor
    // y si uno falla lanza toda la excepción
    return forkJoin(uploadObservables).pipe(
      tap( (imagesNames) => {
        return console.log(imagesNames);
      })
    )

  }

  // sube una única imagen en particular
  uploadImage(imageFile: File):Observable<string>{
    const formData = new FormData();
    formData.append('file', imageFile);

    /*
      uso { fileName: string } para recibir especificamente el fileName de la respuesta
      paso la respuesta del post por el pipe para tomar solamente la parte
      del fileName de la respuesta original
        {
          "secureUrl": "http://localhost:3000/api/files/product/056e506d-9ee3-4200-8e4c-30ecc4c31167.png",
          "fileName": "056e506d-9ee3-4200-8e4c-30ecc4c31167.png"
        }

    */

    return this.http.post<{ fileName: string }>(`${baseUrl}/files/product`, formData)
      .pipe(
        map((res) => res.fileName)
      )
  }

}
