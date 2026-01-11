import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Colores, Flags, Numeracion, StatusCode } from 'app/core/resource/dictionary.constants';
import { DecodedToken } from 'app/core/models/auth/response/decode-token-dto.model';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { InventarioService } from 'app/core/services/inventario/inventario.service';
import { ToolService } from 'app/core/services/tool/tool.service';
import { SecurityService } from 'app/core/auth/auth.service';
import { FuseValidators } from '@fuse/validators';
import { DictionaryErrors, DictionaryWarning } from 'app/core/resource/dictionaryError.constants';
import * as CustomValidator from 'app/core/util/functions';
import { RegistrarMarcaRequest } from 'app/core/models/inventario/marca/request/registrar-marca-request.model';
import { ResponseDTO } from 'app/core/models/generic/response-dto.model';
import { RegistrarMetodoPagoRequest } from 'app/core/models/inventario/metodopago/request/registrar-metodopago-request.model';
import { MetodoPagoService } from 'app/core/services/metodopago/metodopago.service';

@Component({
  selector: 'app-registro-metodopago-page',
  templateUrl: './registro-metodopago-page.component.html',
  styleUrl: './registro-metodopago-page.component.scss'
})
export class RegistroMetodopagoPageComponent implements OnInit {

  public registroMetodoPagoForm: UntypedFormGroup;

  public isCallingService: boolean = Flags.False;

  public colorSelected: string = Colores.DefaultColor;
  private userInfoLogueado: DecodedToken = this.obtenerInfouserInfoLogueado();

  constructor(
    @Inject(MAT_DIALOG_DATA)
    public paramsForms: any,
    public matDialogRef: MatDialogRef<RegistroMetodopagoPageComponent>,
    private _formBuilder: UntypedFormBuilder,
    private _metodopagoService: MetodoPagoService,
    private _toolService: ToolService,
    private _securityService: SecurityService,

  ) {
  }

  ngOnInit(): void {
    this.registroMetodoPagoForm = this._formBuilder.group({
      nombre: ['', [Validators.required, Validators.minLength(Numeracion.Uno), Validators.maxLength(Numeracion.Cincuenta)]],
      descripcion: ['', [Validators.maxLength(Numeracion.DoscientosCincuenta)]],
      color: ['', []],
      orden: ['', [Validators.minLength(Numeracion.Uno), Validators.maxLength(Numeracion.Cincuenta), CustomValidator.CommonValidators.onlyPhoneNumbersForm()]]
    });
  }

  AddMetodoPagoAsync() {

    if (this.registroMetodoPagoForm.invalid) { return; }

    const txtNombre = this.registroMetodoPagoForm.get('nombre').value;

    const txtDescripcion = this.registroMetodoPagoForm.get('descripcion').value;
    const txtColor = this.registroMetodoPagoForm.get('color').value;
    const txtOrden = this.registroMetodoPagoForm.get('orden').value;
    const destinationTimeZoneId = this._toolService.getTimeZone();
    const idUsuario = this.userInfoLogueado.idUsuario;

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
    if (FuseValidators.isEmptyInputValue(txtOrden)) {
      this._toolService.showWarning(DictionaryWarning.InvalidOrden, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(txtNombre)) {
      this._toolService.showWarning(DictionaryWarning.InvalidOrigenRegistro, DictionaryWarning.Tittle);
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

    const request = new RegistrarMetodoPagoRequest();

    request.destinationTimeZoneIdRegistro = destinationTimeZoneId;
    request.color = txtColor;
    request.idUsuario = idUsuario;
    request.nombre = txtNombre;
    request.descripcion = txtDescripcion;
    request.orden = txtOrden;

    this.registroMetodoPagoForm.disable();
    this.isCallingService = Flags.True;

    this._metodopagoService.InsertAsync(request).subscribe((response: ResponseDTO) => {
      if (response.success == Flags.SuccessTransaction) {
        this._toolService.showSuccess(response.message, response.titleMessage);
        this.matDialogRef.close(response);
        this.isCallingService = Flags.False;
        return;
      }
    }, err => {
      if (err.status == StatusCode.Forbidden) {
        this._toolService.showWarning(err.error, DictionaryWarning.Tittle);
        this.registroMetodoPagoForm.enable();
        this.isCallingService = Flags.False;
        console.log(err);
        return;
      }
      this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
      this.registroMetodoPagoForm.enable();
      this.isCallingService = Flags.False;
      console.log(err);
    });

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
