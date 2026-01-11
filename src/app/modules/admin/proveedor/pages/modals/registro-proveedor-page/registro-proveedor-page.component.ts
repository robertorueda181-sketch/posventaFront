import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ErrorCodigo, Flags, Numeracion } from 'app/core/resource/dictionary.constants';
import { DecodedToken } from 'app/core/models/auth/response/decode-token-dto.model';
import { ProveedorService } from 'app/core/services/proveedor/proveedor.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToolService } from 'app/core/services/tool/tool.service';
import { SecurityService } from 'app/core/auth/auth.service';
import { CommonValidators } from 'app/core/util/functions';
import { FuseValidators } from '@fuse/validators';
import { DictionaryErrors, DictionaryWarning } from 'app/core/resource/dictionaryError.constants';
import { RegistrarProveedorRequest } from 'app/core/models/proveedor/request/registrar-proveedor-request.model';
import { ResponseDTO } from 'app/core/models/generic/response-dto.model';

@Component({
  selector: 'app-registro-proveedor-page',
  templateUrl: './registro-proveedor-page.component.html',
  styleUrl: './registro-proveedor-page.component.scss'
})
export class RegistroProveedorPageComponent implements OnInit {

  public registroProveedorForm: UntypedFormGroup;
  public isCallingService: boolean = Flags.False;
  private userInfoLogueado: DecodedToken = this.obtenerInfouserInfoLogueado();
  public nombreArchivo: string;
  public urlLogo: string;
  public selectedFiles: FileList;

  constructor(
    @Inject(MAT_DIALOG_DATA)
    public paramsForms: any,
    public matDialogRef: MatDialogRef<RegistroProveedorPageComponent>,
    private _formBuilder: UntypedFormBuilder,
    private _proveedorService: ProveedorService,
    private _toolService: ToolService,
    private _securityService: SecurityService,
    private cdr: ChangeDetectorRef,
  ) {
  }

  ngOnInit(): void {

    this.registroProveedorForm = this._formBuilder.group({
      numeroDocumento: ['', [Validators.required, CommonValidators.onlyNumbersForm(), Validators.minLength(Numeracion.Tres)]],
      razonSocial: ['', [Validators.required, Validators.minLength(Numeracion.Dos), Validators.maxLength(Numeracion.Cien), CommonValidators.onlyLettersForm()]],
      nombreComercial: ['', [Validators.required, Validators.minLength(Numeracion.Dos), Validators.maxLength(Numeracion.Cien), CommonValidators.onlyLettersForm()]],
      correoElectronico: ['', [Validators.required, CommonValidators.invalidEmail()]],
      celular: ['', [Validators.minLength(Numeracion.Dos), Validators.maxLength(Numeracion.Cincuenta), CommonValidators.onlyPhoneNumbersForm()]],
      direccion: ['', [Validators.minLength(Numeracion.Dos), Validators.maxLength(Numeracion.Cien)]],
    });
  }

  InsertAsync() {

    if (this.registroProveedorForm.invalid) { return; }

    const destinationTimeZoneId = this._toolService.getTimeZone();
    const idUsuario = this.userInfoLogueado.idUsuario;
    const txtNumeroDocumento = this.registroProveedorForm.get('numeroDocumento').value;
    const txtRazonSocial = this.registroProveedorForm.get('razonSocial').value;
    const txtNombreComercial = this.registroProveedorForm.get('nombreComercial').value;
    const txtCorreo = this.registroProveedorForm.get('correoElectronico').value;
    const txtCelular = this.registroProveedorForm.get('celular').value;
    const txtDireccion = this.registroProveedorForm.get('direccion').value;

    if (FuseValidators.isEmptyInputValue(destinationTimeZoneId)) {
      this._toolService.showWarning(DictionaryWarning.InvalidLocalizacion, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(idUsuario)) {
      this._toolService.showWarning(DictionaryWarning.InvalidUIdUsuario, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(txtNumeroDocumento)) {
      this._toolService.showWarning(DictionaryWarning.InvalidNumeroDocumento, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(txtCelular)) {
      this._toolService.showWarning(DictionaryWarning.InvalidCelular, DictionaryWarning.Tittle);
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

    const request = new RegistrarProveedorRequest();

    request.destinationTimeZoneIdRegistro = destinationTimeZoneId;
    request.idUsuario = idUsuario;
    request.numeroDocumento = txtNumeroDocumento;
    request.razonSocial = txtRazonSocial;
    request.nombreComercial = txtNombreComercial;
    request.correoElectronico = txtCorreo;
    request.celular = txtCelular;
    request.direccion = txtDireccion;
    request.nombreArchivo = this.nombreArchivo;
    request.fotoBase64 = this.urlLogo;

    this.registroProveedorForm.disable();
    this.isCallingService = Flags.True;

    this._proveedorService.InsertAsync(request).subscribe((response: ResponseDTO) => {

      if (response.success == Flags.SuccessTransaction) {
        this._toolService.showSuccess(response.message, response.titleMessage);
        this.matDialogRef.close(response);
        this.isCallingService = Flags.False;
        return;
      }

      if (response.code == ErrorCodigo.Advertencia) {
        this._toolService.showWarning(response.message, response.titleMessage);
        this.registroProveedorForm.enable();
        this.isCallingService = Flags.False;
        return;
      }

      this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
      this.registroProveedorForm.enable();
      this.isCallingService = Flags.False;

    }, err => {
      this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
      this.registroProveedorForm.enable();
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
        this.urlLogo = base64String.split(',')[1];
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

  eliminarFoto() {
    this.selectedFiles = null;
    this.nombreArchivo = null;
    this.urlLogo = null;
  }
}
