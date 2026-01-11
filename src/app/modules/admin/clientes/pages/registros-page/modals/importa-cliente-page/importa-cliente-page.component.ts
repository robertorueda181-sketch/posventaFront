import { Component, Inject, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatPaginator, MatPaginatorIntl } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { FuseValidators } from '@fuse/validators';
import { SecurityService } from 'app/core/auth/auth.service';
import { DecodedToken } from 'app/core/models/auth/response/decode-token-dto.model';
import { ImportarClienteRequest } from 'app/core/models/clientes/request/importar-cliente-request.model';
import { ImportarClientesDTO } from 'app/core/models/clientes/response/importar-cliente-dto.model';
import { RespuestaImportarListaClientesDTO } from 'app/core/models/clientes/response/respuesta-importar-lista-productos-dto.model';
import { MonedaDTO } from 'app/core/models/parametro/moneda-dto.model';
import { ErrorCodigo, Flags, Numeracion } from 'app/core/resource/dictionary.constants';
import { DictionaryErrors, DictionaryWarning } from 'app/core/resource/dictionaryError.constants';
import { ClienteService } from 'app/core/services/cliente/cliente.service';
import { SpanishClientesPaginatorService } from 'app/core/services/paginator/clientes/registros/spanish-lista-clientes-paginator.service';
import { ToolService } from 'app/core/services/tool/tool.service';

@Component({
  selector: 'app-importa-cliente-page',
  templateUrl: './importa-cliente-page.component.html',
  styleUrl: './importa-cliente-page.component.scss',
  providers: [
    {
      provide: MatPaginatorIntl,
      useClass: SpanishClientesPaginatorService,
    }
  ],
})
export class ImportaClientePageComponent {

  public pageSlice: MatTableDataSource<RespuestaImportarListaClientesDTO> = new MatTableDataSource();
  public importaClienteTableColumns: string[] = ['resultado', 'tipoDocumento', 'numeroDocumento', 'nombres', 'apellidos', 'genero', 'correoElectronico', 'celular', 'direccion'];
  public allListaClienteImportacionDataSource: MatTableDataSource<RespuestaImportarListaClientesDTO> = new MatTableDataSource();

  @ViewChild(MatPaginator) private _paginator: MatPaginator;

  private userInfoLogueado: DecodedToken = this.obtenerInfouserInfoLogueado();
  public monedaInfo: MonedaDTO = this.obtenerInfoMoneda();
  selectedFileName: string | null = null;
  public archivoImportar: Blob;

  public isCallingService: boolean = Flags.False;
  public isExportingReport: boolean = Flags.False;
  public disabledBuscar: boolean = Flags.False;

  constructor(
    public matDialogRef: MatDialogRef<ImportaClientePageComponent>,
    @Inject(MAT_DIALOG_DATA)
    public paramsForms: any,
    private _toolService: ToolService,
    private _securityService: SecurityService,
    private _clienteService: ClienteService,

  ) {
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.selectedFileName = file.name;
      this.archivoImportar = file;
    }
  }

  procesarArchivo(): void {

    const destinationTimeZoneId = this._toolService.getTimeZone();
    const idUsuario = this.userInfoLogueado.idUsuario;
    const archivoImportar = this.archivoImportar;

    if (FuseValidators.isEmptyInputValue(destinationTimeZoneId)) {
      this._toolService.showWarning(DictionaryWarning.InvalidLocalizacion, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(idUsuario)) {
      this._toolService.showWarning(DictionaryWarning.InvalidUIdUsuario, DictionaryWarning.Tittle);
      return;
    }

    if (FuseValidators.isEmptyInputValue(archivoImportar)) {
      this._toolService.showWarning(DictionaryWarning.InvalidArchivo, DictionaryWarning.Tittle);
      return;
    }

    const request = new ImportarClienteRequest();

    request.destinationTimeZoneIdRegistro = destinationTimeZoneId;
    request.idUsuario = idUsuario;
    request.archivo = archivoImportar;

    this.isCallingService = Flags.True;

    const formData = new FormData();

    formData.append('destinationTimeZoneIdRegistro', request.destinationTimeZoneIdRegistro);
    formData.append('idUsuario', request.idUsuario);
    formData.append('archivo', request.archivo);

    this._clienteService.ImportarClientesAsync(formData).subscribe((response: ImportarClientesDTO) => {

      if (response.success == Flags.SuccessTransaction) {

        this._toolService.showSuccess(response.message, response.titleMessage);

        const byteCharacters = atob(response.archivoValidado);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'ArchivoValidado.xlsx';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        this.isCallingService = Flags.False;

        this.allListaClienteImportacionDataSource.data = response.lstClientes;
        this.pageSlice.data = [];
        if (this.allListaClienteImportacionDataSource.data.length > Numeracion.Cero) {
          this.disabledBuscar = Flags.False;
          this.setPageSlice(this.allListaClienteImportacionDataSource.data);

          return;
        }

        this.disabledBuscar = Flags.True;
        this.selectedFileName = null;

        return;

      }

      if (response.code == ErrorCodigo.Advertencia) {
        this._toolService.showWarning(response.message, response.titleMessage);
        const byteCharacters = atob(response.archivoValidado);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'ArchivoValidado.xlsx';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        this.isCallingService = Flags.False;

        this.allListaClienteImportacionDataSource.data = response.lstClientes;
        this.pageSlice.data = [];
        if (this.allListaClienteImportacionDataSource.data.length > Numeracion.Cero) {
          this.disabledBuscar = Flags.False;
          this.setPageSlice(this.allListaClienteImportacionDataSource.data);

          return;
        }
        return;
      }

      this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
      this.isCallingService = Flags.False;

    }, err => {
      this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
      this.isCallingService = Flags.False;
      console.log(err);
    });
  }

  clearSelectedFile() {
    this.selectedFileName = null;
  }

  triggerFileInput(fileInput: HTMLInputElement) {
    fileInput.click();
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

  trackByFn(index: number, item: any): any {
    return item.id || index;
  }

  sortingActivoData = (data: any, sortHeaderId: string) => {
    return this._toolService.sortingActivoData(data, sortHeaderId);
  };

  onPageChange(event: any): void {
    const startIndex = event.pageIndex * event.pageSize;
    let endIndex = startIndex + event.pageSize;
    if (endIndex > this.allListaClienteImportacionDataSource.data.length) {
      endIndex = this.allListaClienteImportacionDataSource.data.length;
    }

    this.pageSlice.data = this.allListaClienteImportacionDataSource.data.slice(startIndex, endIndex);
  }

  setPageSlice(data) {
    this.pageSlice.data = data.slice(Numeracion.Cero, Numeracion.Diez);
    if (this._paginator) {
      this._paginator.pageIndex = Numeracion.Cero;
      this._paginator.pageSize = Numeracion.Diez;
    }
  }

  getPlantillaImporteClienteAsync() {

    this.isExportingReport = Flags.True
    this._clienteService.GetPlantillaImportarClientesAsync().subscribe((response: any) => {
      this.isExportingReport = Flags.False;
      if (response) {
        const fileURL = window.URL.createObjectURL(new Blob([response], { type: "application/vnd.ms-excel" }))
        const a = document.createElement('a')
        a.download = `Plantilla_Importar_Clientes.xlsx`;
        a.href = fileURL
        a.click()
        a.parentNode?.removeChild(a)
      }
    }, err => {
      this.isExportingReport = Flags.False
      console.log(err);
    });
  }

  obtenerInfoMoneda(): MonedaDTO {
    return this._securityService.getMonedaStorage();
  }

}
