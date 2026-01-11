import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DecodedToken } from 'app/core/models/auth/response/decode-token-dto.model';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ProveedorDTO } from 'app/core/models/proveedor/response/proveedor-dto.model';
import { ToolService } from 'app/core/services/tool/tool.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonValidators } from 'app/core/util/functions';
import { Flags, Numeracion } from 'app/core/resource/dictionary.constants';
import { DictionaryWarning } from 'app/core/resource/dictionaryError.constants';

@Component({
  selector: 'app-detalle-proveedor-page',
  templateUrl: './detalle-proveedor-page.component.html',
  styleUrl: './detalle-proveedor-page.component.scss'
})
export class DetalleProveedorPageComponent implements OnInit {

  userInfoLogueado: DecodedToken;
  detalleProveedorForm: UntypedFormGroup;

  public proveedor: ProveedorDTO;

  public nombreArchivo: string;
  public foto: string;
  public selectedFiles: FileList;

  constructor(
    public matDialogRef: MatDialogRef<DetalleProveedorPageComponent>,
    @Inject(MAT_DIALOG_DATA)
    public paramsForms: any,
    private _formBuilder: UntypedFormBuilder,
    private _toolService: ToolService,
    private cdr: ChangeDetectorRef,
  ) {
  }

  ngOnInit(): void {
    console.log('proveedor')
    this.proveedor = this.paramsForms.proveedor;

    this.foto = this.proveedor.urlLogo;

    this.detalleProveedorForm = this._formBuilder.group({
      numeroDocumento: [this.proveedor.numeroDocumento, [Validators.required, CommonValidators.onlyNumbersForm()]],
      razonSocial: [this.proveedor.razonSocial, [Validators.required, Validators.minLength(Numeracion.Dos), Validators.maxLength(Numeracion.Cien), CommonValidators.onlyLettersForm()]],
      nombreComercial: [this.proveedor.nombreComercial, [Validators.required, Validators.minLength(Numeracion.Dos), Validators.maxLength(Numeracion.Cien), CommonValidators.onlyLettersForm()]],
      correoElectronico: [this.proveedor.correoElectronico, [Validators.required, CommonValidators.invalidEmail()]],
      celular: [this.proveedor.celular, [Validators.minLength(Numeracion.Dos), Validators.maxLength(Numeracion.Cincuenta), CommonValidators.onlyPhoneNumbersForm()]],
      direccion: [this.proveedor.direccion, [Validators.minLength(Numeracion.Dos), Validators.maxLength(Numeracion.Cien)]],
      fechaRegistro: [this.proveedor.fechaRegistro],
      fechaActualizacion: [this.proveedor.fechaActualizacion],
    });

    this.detalleProveedorForm.disable();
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

  eliminarFoto() {
    this.selectedFiles = null;
    this.nombreArchivo = null;
    this.foto = null;

  }

  compareObjects(o1: any, o2: any): boolean {
    return o1.codigoMoneda === o2.codigoMoneda;
  }

  cerrarVentanaEmergente() {
    this.matDialogRef.close();
  }

  isMobilSize(): boolean {
    return this._toolService.isMobilSize();
  }

}
