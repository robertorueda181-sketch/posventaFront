import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ErrorCodigo, Flags, Numeracion } from 'app/core/resource/dictionary.constants';
import { DecodedToken } from 'app/core/models/auth/response/decode-token-dto.model';
import { ProveedorDTO } from 'app/core/models/proveedor/response/proveedor-dto.model';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ProveedorService } from 'app/core/services/proveedor/proveedor.service';
import { ToolService } from 'app/core/services/tool/tool.service';
import { SecurityService } from 'app/core/auth/auth.service';
import { CommonValidators } from 'app/core/util/functions';
import { DictionaryErrors, DictionaryWarning } from 'app/core/resource/dictionaryError.constants';
import { FuseValidators } from '@fuse/validators';
import { ActualizarProveedorRequest } from 'app/core/models/proveedor/request/actualizar-proveedor-request.model';
import { ResponseDTO } from 'app/core/models/generic/response-dto.model';

@Component({
  selector: 'app-modifica-proveedor-page',
  templateUrl: './modifica-proveedor-page.component.html',
  styleUrl: './modifica-proveedor-page.component.scss'
})
export class ModificaProveedorPageComponent implements OnInit {

  actualizaProveedorForm: UntypedFormGroup;
  isCallingService: boolean = Flags.False;

  private userInfoLogueado: DecodedToken = this.obtenerInfouserInfoLogueado();

  public proveedor: ProveedorDTO;
  public foto: string;
  public selectedFiles: FileList;
  public nombreArchivo: string;

  constructor(
    public matDialogRef: MatDialogRef<ModificaProveedorPageComponent>,
    @Inject(MAT_DIALOG_DATA)
    public paramsForms: any,
    private _formBuilder: UntypedFormBuilder,
    private _proveedorService: ProveedorService,
    private _toolService: ToolService,
    private _securityService: SecurityService,
    private cdr: ChangeDetectorRef,
  ) {
  }

  ngOnInit(): void {

    this.proveedor = this.paramsForms.proveedor;

    this.foto = this.proveedor.urlLogo;

    this.actualizaProveedorForm = this._formBuilder.group({
      numeroDocumento: [this.proveedor.numeroDocumento, [Validators.minLength(Numeracion.Dos), Validators.maxLength(Numeracion.Cincuenta), CommonValidators.onlyPhoneNumbersForm()]],
      razonSocial: [this.proveedor.razonSocial, [Validators.required, Validators.minLength(Numeracion.Dos), Validators.maxLength(Numeracion.Cien), CommonValidators.onlyLettersForm()]],
      nombreComercial: [this.proveedor.nombreComercial, [Validators.required, Validators.minLength(Numeracion.Dos), Validators.maxLength(Numeracion.Cien), CommonValidators.onlyLettersForm()]],
      correoElectronico: [{ value: this.proveedor.correoElectronico, disabled: true }],
      celular: [this.proveedor.celular, [Validators.minLength(Numeracion.Dos), Validators.maxLength(Numeracion.Cincuenta), CommonValidators.onlyPhoneNumbersForm()]],
      direccion: [this.proveedor.direccion, [Validators.minLength(Numeracion.Dos), Validators.maxLength(Numeracion.Cien)]],
    });
  }

  UpdateAsync() {

    if (this.actualizaProveedorForm.invalid) { return; }

    const destinationTimeZoneId = this._toolService.getTimeZone();
    const idUsuario = this.userInfoLogueado.idUsuario;
    const idProveedorSelected = this.proveedor.id;
    const txtNumeroDocumento = this.actualizaProveedorForm.value.numeroDocumento;
    const txtRazonSocial = this.actualizaProveedorForm.value.razonSocial;
    const txtNombreComercial = this.actualizaProveedorForm.value.nombreComercial;
    const txtCelular = this.actualizaProveedorForm.value.celular;
    const txtDireccion = this.actualizaProveedorForm.value.direccion;

    if (FuseValidators.isEmptyInputValue(idProveedorSelected)) {
      this._toolService.showWarning(DictionaryWarning.InvalidId, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(destinationTimeZoneId)) {
      this._toolService.showWarning(DictionaryWarning.InvalidLocalizacion, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(idUsuario)) {
      this._toolService.showWarning(DictionaryWarning.InvalidUIdUsuario, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(txtNumeroDocumento)) {
      this._toolService.showWarning(DictionaryWarning.InvalidNombres, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(txtRazonSocial)) {
      this._toolService.showWarning(DictionaryWarning.InvalidNombres, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(txtNombreComercial)) {
      this._toolService.showWarning(DictionaryWarning.InvalidApellidos, DictionaryWarning.Tittle);
      return;
    }

    const request = new ActualizarProveedorRequest();

    request.DestinationTimeZoneIdActualizacion = destinationTimeZoneId;
    request.id = idProveedorSelected;
    request.idUsuario = idUsuario;
    request.numeroDocumento = txtNumeroDocumento;
    request.razonSocial = txtRazonSocial;
    request.nombreComercial = txtNombreComercial;
    request.celular = txtCelular;
    request.direccion = txtDireccion;
    request.nombreArchivo = this.nombreArchivo;
    request.foto = this.foto;

    this.actualizaProveedorForm.disable();
    this.isCallingService = Flags.True;

    this._proveedorService.UpdateAsync(request).subscribe((response: ResponseDTO) => {

      if (response.success) {
        this._toolService.showSuccess(response.message, response.titleMessage);
        this.matDialogRef.close(response);
        this.isCallingService = Flags.False;
        return;
      }

      if (response.code == ErrorCodigo.Advertencia) {
        this._toolService.showWarning(response.message, response.titleMessage);
        this.actualizaProveedorForm.enable();
        this.isCallingService = Flags.False;
        return;
      }

      this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
      this.actualizaProveedorForm.enable();
      this.isCallingService = Flags.False;

    }, err => {
      this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
      this.actualizaProveedorForm.enable();
      this.isCallingService = Flags.False;
      console.log(err);
    });
  }
  onFileSelected(event: any) {

    if (this.excedeTamanioFiles(event.target.files)) {
      event.target.value = ''
      this.selectedFiles = null;
      this._toolService.showWarning(DictionaryWarning.ExcedeTamanioArchivos, DictionaryWarning.Tittle)
      return;
    }

    const files = event.target.files;

    if (files.length > Numeracion.Cero) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedFiles = e.target.result;
        const base64String = e.target.result as string;
        this.foto = base64String.split(',')[1];
        this.nombreArchivo = file.name;

        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  excedeTamanioFiles(selectedFiles: FileList): boolean {

    let totalSizeInBytes = Numeracion.Cero;

    for (let i = Numeracion.Cero; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      totalSizeInBytes += file.size;
    }

    const totalSizeInKB = totalSizeInBytes / 1024;

    const maxSizeInKB = 250;

    if (totalSizeInKB > maxSizeInKB) {
      return Flags.True;
    }

    return Flags.False;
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

  eliminarFoto() {
    this.selectedFiles = null;
    this.nombreArchivo = null;
    this.foto = null;

  }
}
