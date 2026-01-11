import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Flags, Numeracion } from 'app/core/resource/dictionary.constants';
import { DecodedToken } from 'app/core/models/auth/response/decode-token-dto.model';
import { MetodoPagosDTO } from 'app/core/models/inventario/metodopago/response/metodopagos-dto.model';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToolService } from 'app/core/services/tool/tool.service';
import { SecurityService } from 'app/core/auth/auth.service';
import { MetodoPagoService } from 'app/core/services/metodopago/metodopago.service';
import { DictionaryErrors, DictionaryWarning } from 'app/core/resource/dictionaryError.constants';
import { ResponseDTO } from 'app/core/models/generic/response-dto.model';
import { FuseValidators } from '@fuse/validators';
import * as CustomValidator from 'app/core/util/functions';
import { ActualizarMetodoPagoRequest } from 'app/core/models/inventario/metodopago/request/actualizar-metodopago-request.model';

@Component({
  selector: 'app-modifica-metodopago-page',
  templateUrl: './modifica-metodopago-page.component.html',
  styleUrl: './modifica-metodopago-page.component.scss'
})
export class ModificaMetodopagoPageComponent implements OnInit {

  actualizaMetodoPagoForm: UntypedFormGroup;
  isCallingService: boolean = Flags.False;

  private userInfoLogueado: DecodedToken = this.obtenerInfouserInfoLogueado();

  public metodopago: MetodoPagosDTO;

  constructor(
    public matDialogRef: MatDialogRef<ModificaMetodopagoPageComponent>,
    @Inject(MAT_DIALOG_DATA)
    public paramsForms: any,
    private _formBuilder: UntypedFormBuilder,
    private _metodopagoService: MetodoPagoService,
    private _toolService: ToolService,
    private _securityService: SecurityService,
  ) {
  }

  ngOnInit(): void {
    this.metodopago = this.paramsForms.metodopago;
    this.actualizaMetodoPagoForm = this._formBuilder.group({
      nombre: [this.metodopago.nombre, [Validators.required, Validators.minLength(Numeracion.Dos), Validators.maxLength(Numeracion.Cincuenta)]],
      descripcion: [this.metodopago.descripcion, [Validators.maxLength(Numeracion.DoscientosCincuenta)]],
      color: [this.metodopago.color, [Validators.required]],
      activo: [this.metodopago.activo],
      orden: [this.metodopago.orden, [Validators.minLength(Numeracion.Uno), Validators.maxLength(Numeracion.Cincuenta), CustomValidator.CommonValidators.onlyPhoneNumbersForm()]],
    });
  }

  UpdateAsync() {

    if (this.actualizaMetodoPagoForm.invalid) { return; }

    const idMetodopagoSelected = this.metodopago.id;
    const txtNombre = this.actualizaMetodoPagoForm.value.nombre;
    const txtDescripcion = this.actualizaMetodoPagoForm.value.descripcion;
    const txtColor = this.actualizaMetodoPagoForm.value.color;
    const txtOrden = this.actualizaMetodoPagoForm.value.orden;
    const destinationTimeZoneId = this._toolService.getTimeZone();
    const idUsuario = this.userInfoLogueado.idUsuario;
    const cboActivo = this.actualizaMetodoPagoForm.value.activo;

    if (FuseValidators.isEmptyInputValue(destinationTimeZoneId)) {
      this._toolService.showWarning(DictionaryWarning.InvalidLocalizacion, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(idUsuario)) {
      this._toolService.showWarning(DictionaryWarning.InvalidUIdUsuario, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(txtColor)) {
      this._toolService.showWarning(DictionaryWarning.InvalidColor, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(idMetodopagoSelected)) {
      this._toolService.showWarning(DictionaryWarning.InvalidId, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(txtNombre)) {
      this._toolService.showWarning(DictionaryWarning.InvalidNombre, DictionaryWarning.Tittle);
      return;
    }

    if (!CustomValidator.UtilExtension.isValidMinTwoLength(txtNombre)) {
      this._toolService.showWarning(DictionaryWarning.AllowMinTwoLength, DictionaryWarning.Tittle);
      return;
    }

    if (!CustomValidator.UtilExtension.isValidFiftyLength(txtNombre)) {
      this._toolService.showWarning(DictionaryWarning.AllowMaxFiftyLength, DictionaryWarning.Tittle);
      return;
    }

    if (!CustomValidator.UtilExtension.isValidTwoHundredFiftyLength(txtDescripcion)) {
      this._toolService.showWarning(DictionaryWarning.AllowMaxTwoHundredFiftyLength, DictionaryWarning.Tittle);
      return;
    }

    const request = new ActualizarMetodoPagoRequest();

    request.destinationTimeZoneIdActualizacion = destinationTimeZoneId;
    request.color = txtColor;
    request.id = idMetodopagoSelected;
    request.idUsuario = idUsuario;
    request.nombre = txtNombre;
    request.descripcion = txtDescripcion;
    request.orden = txtOrden;
    request.activo = cboActivo;

    this.actualizaMetodoPagoForm.disable();
    this.isCallingService = Flags.True;

    this._metodopagoService.UpdateAsync(request).subscribe((response: ResponseDTO) => {
      if (response.success) {
        this._toolService.showSuccess(response.message, response.titleMessage);
        this.matDialogRef.close(response);
        this.isCallingService = Flags.False;
        return;
      }
    }, err => {
      this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
      this.actualizaMetodoPagoForm.enable();
      this.isCallingService = Flags.False;
      console.log(err);
    });
  }

  compareObjects(o1: any, o2: any): boolean {
    return o1.id === o2.id;
  }

  cerrarVentanaEmergente() {
    this.matDialogRef.close();
  }

  isMobilSize(): boolean {
    return this._toolService.isMobilSize();
  }

  obtenerInfouserInfoLogueado(): DecodedToken {
    return this._securityService.getDecodetoken();
  }
}
