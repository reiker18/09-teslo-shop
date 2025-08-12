import { Component, input } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';
import { FormUtils } from '@utils/form-utils';

@Component({
  selector: 'form-error-label',
  imports: [],
  templateUrl: './form-error-label.component.html',
})
export class FormErrorLabelComponent {
  // al recibir un AbstractControl llega todo el objeto con los errores y
  // toda la información del mismo
  control = input.required<AbstractControl>();

  get errorMessage(){
    const errors: ValidationErrors = this.control().errors || {};

    // verifico que el formulario haya sido tocado (touched) y
    // que el objeto tenga errores
    return this.control().touched && Object.keys(errors).length > 0
      ? FormUtils.getTextError(errors)
      : null;
  }


}
