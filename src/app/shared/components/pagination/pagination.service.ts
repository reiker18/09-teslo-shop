import { inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

@Injectable({providedIn: 'root'})
export class PaginationService {
  constructor() { }

  private activatedRoute = inject(ActivatedRoute);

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


}
