import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DecodedToken } from 'app/core/models/auth/response/decode-token-dto.model';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { ArchivoExcel, DictionaryInfo, ErrorCodigo, Flags, ImagenesUrl, Numeracion } from 'app/core/resource/dictionary.constants';
import { MatSort } from '@angular/material/sort';
import { MatDrawer } from '@angular/material/sidenav';
import { MatTableDataSource } from '@angular/material/table';
import { ProveedorDTO } from 'app/core/models/proveedor/response/proveedor-dto.model';
import { MatPaginator, MatPaginatorIntl } from '@angular/material/paginator';
import { forkJoin, Subject } from 'rxjs';
import { SecurityService } from 'app/core/auth/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { FuseConfirmationService } from '@fuse/services/confirmation';
import { ToolService } from 'app/core/services/tool/tool.service';
import { ProveedorService } from 'app/core/services/proveedor/proveedor.service';
import { SpanishProveedorPaginatorService } from 'app/core/services/paginator/clientes/registros/spanish-lista-proveedor-paginator.service';
import { DictionaryErrors, DictionaryWarning } from 'app/core/resource/dictionaryError.constants';
import * as XLSX from 'xlsx-js-style';
import { ObtenerProveedorRequest } from 'app/core/models/proveedor/request/obtener-proveedor-request.model';
import { RegistroProveedorPageComponent } from './modals/registro-proveedor-page/registro-proveedor-page.component';
import { FuseValidators } from '@fuse/validators';
import { ActualizarActivoProveedorRequest } from 'app/core/models/proveedor/request/actualizar-activo-proveedor-request.model';
import { ResponseDTO } from 'app/core/models/generic/response-dto.model';
import { ModificaProveedorPageComponent } from './modals/modifica-proveedor-page/modifica-proveedor-page.component';
import { DetalleProveedorPageComponent } from './modals/detalle-proveedor-page/detalle-proveedor-page.component';
import { EliminarProveedorRequest } from 'app/core/models/proveedor/request/eliminar-proveedor-request.model';

@Component({
  selector: 'app-lista-proveedor-page',
  templateUrl: './lista-proveedor-page.component.html',
  styleUrl: './lista-proveedor-page.component.scss',
  providers: [
    {
      provide: MatPaginatorIntl,
      useClass: SpanishProveedorPaginatorService,
    }
  ]
})
export class ListaProveedorPageComponent implements OnInit, AfterViewInit, OnDestroy {

  private decodeToken: DecodedToken;
  private configForm: UntypedFormGroup;

  public disabledAcciones: boolean = Flags.False;
  public disabledBuscar: boolean = Flags.False;
  public disabledExportar: boolean = Flags.False;

  public skeleton: boolean = Flags.False;
  public skeletonNumber: number = Numeracion.Ocho;

  public textoResultadoTable: string = "";
  public imgNoDataUltimosRegistros: string = ImagenesUrl.noDataUltimosRegistros;

  @ViewChild(MatSort) set matSort(sort: MatSort) {
    this.pageSlice.sort = sort;
  }

  @ViewChild('matDrawer')
  private matDrawer: MatDrawer;

  public minDate: Date = this._toolService.getMinDateFIlter();
  public maxDate: Date = this._toolService.getMaxDateFIlter();

  filtroProveedorForm: UntypedFormGroup;

  @ViewChild(MatPaginator) private _paginator: MatPaginator;

  public pageSlice: MatTableDataSource<ProveedorDTO> = new MatTableDataSource();
  public allProveedorDataSource: MatTableDataSource<ProveedorDTO> = new MatTableDataSource();
  public proveedorTableColumns: string[] = ['urlLogo', 'numeroDocumento', 'razonSocial', 'nombreComercial', 'celular', 'fechaRegistro', 'activarDesactivar', 'acciones'];
  private _unsubscribeAll: Subject<any> = new Subject<any>();

  constructor(
    private _formBuilder: UntypedFormBuilder,
    private _securityService: SecurityService,
    private _proveedorService: ProveedorService,
    private _matDialog: MatDialog,
    private _fuseConfirmationService: FuseConfirmationService,
    private _toolService: ToolService,) {
         debugger;
  }

  onPageChange(event: any): void {
    const startIndex = event.pageIndex * event.pageSize;
    let endIndex = startIndex + event.pageSize;
    if (endIndex > this.allProveedorDataSource.data.length) {
      endIndex = this.allProveedorDataSource.data.length;
    }

    this.pageSlice.data = this.allProveedorDataSource.data.slice(startIndex, endIndex);
  }

  ngAfterViewInit() {
    this.pageSlice.sortingDataAccessor = this.sortingActivoData;
    this.allProveedorDataSource.paginator = this._paginator;

  }

  ngOnDestroy() {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  ngOnInit() {
    console.log('Lista Proveedor Page Init');
    debugger;
    this.formFiltros();
    this.showSkeleton();
    this.getFilterComboConsulta();
  }

  formFiltros() {

    this.decodeToken = this.obtenerInfouserInfoLogueado();
    this.filtroProveedorForm = this._formBuilder.group({
      numeroDocumento: [''],
      razonSocial: [''],
      nombreComercial: [''],
      celular: [''],
      direccion: [''],
      correoElectronico: [''],
      fechaRegistroInicio: [this._toolService.getStartDateOfYear()],
      fechaRegistroFin: [this._toolService.getEndDateOfYear()],
    });
  }

  getFilterComboConsulta() {
    const request = this.obtenerRequest();
    forkJoin({
      dataProveedor: this._proveedorService.GetAllByFilterAsync(request),
    }).subscribe({
      next: (response) => {
        this.allProveedorDataSource.data = response.dataProveedor;
        this.pageSlice.data = [];

        if (this.allProveedorDataSource.data.length > Numeracion.Cero) {
          this.disabledExportar = Flags.False;
          this.setPageSlice(this.allProveedorDataSource.data);
          this.disabledBuscar = Flags.False;
          this.hideSkeleton();
          return;
        }
        this.textoResultadoTable = DictionaryInfo.NoDataResult;
        this.disabledBuscar = Flags.False;
        this.disabledExportar = Flags.True;
        this.hideSkeleton();
      },
      error: (err) => {
        this.hideSkeleton();
        this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
        this.disabledBuscar = Flags.False;
        console.log(err);
      },
    });
  }

  obtenerRequest(): ObtenerProveedorRequest {

    const request = new ObtenerProveedorRequest();
    request.destinationTimeZoneId = this._toolService.getTimeZone();
    request.idUsuario = this.decodeToken.idUsuario;
    request.numeroDocumento = this.filtroProveedorForm.get('numeroDocumento').value == "" ? null : this.filtroProveedorForm.get('numeroDocumento').value;
    request.razonSocial = this.filtroProveedorForm.get('razonSocial').value == "" ? null : this.filtroProveedorForm.get('razonSocial').value;
    request.nombreComercial = this.filtroProveedorForm.get('nombreComercial').value == "" ? null : this.filtroProveedorForm.get('nombreComercial').value;
    request.celular = this.filtroProveedorForm.get('celular').value == "" ? null : this.filtroProveedorForm.get('celular').value;
    request.direccion = this.filtroProveedorForm.get('direccion').value == "" ? null : this.filtroProveedorForm.get('direccion').value;
    request.correoElectronico = this.filtroProveedorForm.get('correoElectronico').value == "" ? null : this.filtroProveedorForm.get('correoElectronico').value;
    request.fechaRegistroInicio = this.filtroProveedorForm.get('fechaRegistroInicio').value == "" ? null : this.filtroProveedorForm.get('fechaRegistroInicio').value;
    request.fechaRegistroFin = this.filtroProveedorForm.get('fechaRegistroFin').value == "" ? null : this.filtroProveedorForm.get('fechaRegistroFin').value;

    return request;
  }

  GetAllByFilterAsync(disabledBuscar: boolean, hideFilter: boolean, esBusquedaBoton: boolean) {

    const request = this.obtenerRequest();

    this.disabledBuscar = disabledBuscar;

    this._proveedorService.GetAllByFilterAsync(request).subscribe((response: ProveedorDTO[]) => {
      this.allProveedorDataSource.data = response;
      this.pageSlice.data = [];
      if (this.allProveedorDataSource.data.length > Numeracion.Cero) {
        this.disabledExportar = Flags.False;
        this.setPageSlice(this.allProveedorDataSource.data);
        this.disabledBuscar = Flags.False;
        this.hideSkeleton();
        if (hideFilter) {
          this.closedDrawer();
        }
        return;
      }
      this.textoResultadoTable = DictionaryInfo.NoDataResult;
      this.disabledBuscar = Flags.False;
      this.disabledExportar = Flags.True;
      this.hideSkeleton();
      if (hideFilter) {
        this.closedDrawer();
      }
    }, err => {
      this.hideSkeleton();
      this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
      this.disabledBuscar = Flags.False;
      console.log(err);
      if (hideFilter) {
        this.closedDrawer();
      }
    });
  }

  UpdateActivoProveedorAsync(proveedor: ProveedorDTO, isChecked: boolean): void {

    const destinationTimeZoneId = this._toolService.getTimeZone()
    const idUsuario = this.decodeToken.idUsuario;
    const idProveedor = proveedor.id;

    if (FuseValidators.isEmptyInputValue(idProveedor)) {
      this._toolService.showWarning(DictionaryWarning.InvalidIdProveedor, DictionaryWarning.Tittle);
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

    const request = new ActualizarActivoProveedorRequest();
    request.destinationTimeZoneIdActualizacion = destinationTimeZoneId;
    request.id = idProveedor;
    request.idUsuario = idUsuario;
    request.activo = isChecked;
    this.disabledAcciones = Flags.True;
    this._proveedorService.UpdateActivoAsync(request).subscribe((response: ResponseDTO) => {

      if (response.success) {
        const data = this.allProveedorDataSource.data;
        const proveedorToUpdate = data.find(item => item.id === proveedor.id);
        if (proveedorToUpdate) {
          proveedorToUpdate.activo = isChecked;
        }
        this.allProveedorDataSource.data = data;
        this.disabledAcciones = Flags.False;
        return;
      }
      this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
    }, err => {
      this.disabledAcciones = Flags.True;
      this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
      console.log(err);
    });
  }

  onExportar() {

    if (this.pageSlice.data.length === Numeracion.Cero) { return; }

    const fileName = ArchivoExcel.NombreExcelExportarProveedor;
    const nameSheet = ArchivoExcel.NombreHojaExcelProveedor;

    const dataSource: ProveedorDTO[] = this.allProveedorDataSource.data;
    const reportData: any[] = [];

    dataSource.forEach(element => {
      const data = {
        "Número De Documento": element.numeroDocumento,
        "Razon Social": element.razonSocial,
        "Nombre Del Comercial": element.nombreComercial,
        "Correo Electrónico": element.correoElectronico,
        "Celular": element.celular,
        "Dirección": element.direccion,
        "Fecha Registro": this._toolService.formatoFecha(element.fechaRegistro),
        "¿Activo?": element.activo == Flags.False ? "No" : "Si",
      };
      reportData.push(data);
    });

    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(reportData, {
      header: [, "Número De Documento", "Razon social", "Nombre Del Comercial", "Correo Electrónico", "Celular", "Dirección", "Fecha Registro", "¿Activo?"]
    });

    const columnWidths = reportData.reduce((widths, row) => {
      Object.keys(row).forEach((key, i) => {
        const valueLength = row[key] ? row[key].toString().length : 20;
        widths[i] = Math.max(widths[i] || 20, valueLength);
      });
      return widths;
    }, []);

    ws['!cols'] = columnWidths.map(w => ({ width: w + Numeracion.Cuatro }));

    const headerKeys = ["A1", "B1", "C1", "D1", "E1", "F1", "G1", "H1", "I1"];
    headerKeys.forEach(cell => {
      if (ws[cell]) {
        ws[cell].s = {
          fill: { fgColor: { rgb: "4f46e5" } },
          font: { bold: true, color: { rgb: "ffffff" } },
          alignment: { horizontal: "center", vertical: "center" },
          border: {
            bottom: { style: "thin", color: { rgb: "000000" } },
          }
        };
      }
    });

    // Aplicar color dinámico de fondo a la columna "Categoría" (B)
    Object.keys(ws).forEach(cell => {
      const col = cell[0]; // Columna (A, B, C, etc.)
      const row = parseInt(cell.substring(1), 10); // Fila (1, 2, 3, etc.)
      if (!isNaN(row) && row > 1) { // Aplicar estilo solo a las filas de datos

        // Centramos "Fecha Ingreso" y "¿Activo?"
        if (col === "A" || col === "B" || col === "C" || col === "D" || col === "E" || col === "F" || col === "G" || col === "H" || col === "J" || col === "K" || col === "I") {
          if (ws[cell]) {
            ws[cell].s = {
              alignment: { horizontal: "center", vertical: "center" }
            };
          }
        }
      }
    });

    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, nameSheet);
    XLSX.writeFile(wb, fileName);
  }

  onShowFormRegistrarProveedor() {
    const dialogRef = this._matDialog.open(RegistroProveedorPageComponent, {
    });
    dialogRef.afterClosed()
      .subscribe((response) => {
        if (response) {
          if (response.success == Flags.SuccessTransaction) {
            this.getSkeletonCount();
            this.showSkeleton();
            this.GetAllByFilterAsync(Flags.False, Flags.False, Flags.False);
          }
        }
      });
  }

  onShowFormModificaProveedor(proveedor: ProveedorDTO) {
    const dialogRef = this._matDialog.open(ModificaProveedorPageComponent, {
      data: {
        proveedor: proveedor
      }
    });
    dialogRef.afterClosed()
      .subscribe((response) => {
        if (response) {
          if (response.success == Flags.SuccessTransaction) {
            this.getSkeletonCount();
            this.showSkeleton();
            this.GetAllByFilterAsync(Flags.False, Flags.False, Flags.False);
          }
        }
      });
  }

  onShowFormDetalleProveedor(proveedor: ProveedorDTO) {
    this.showFormDetalleProveedorDialog(proveedor);
  }

  showFormDetalleProveedorDialog(proveedor: ProveedorDTO) {
    this._matDialog.open(DetalleProveedorPageComponent, {
      autoFocus: Flags.False,
      data: {
        proveedor: proveedor,
      }
    });
  }

  DeleteAsync(proveedor: ProveedorDTO) {
    this.configForm = this._formBuilder.group({
      title: 'Borrar proveedor',
      message: '¿Seguro que quieres borrar el proveedor ' + proveedor.razonSocial + '?.',
      icon: this._formBuilder.group({
        show: true,
        name: 'heroicons_outline:exclamation-triangle',
        color: 'warn',
      }),
      actions: this._formBuilder.group({
        confirm: this._formBuilder.group({
          show: true,
          label: 'Borrar',
          color: 'warn',
        }),
        cancel: this._formBuilder.group({
          show: true,
          label: 'Cancelar',
        }),
      }),
      dismissible: true,
    });

    const dialogRef = this._fuseConfirmationService.open(this.configForm.value);

    dialogRef.afterClosed().subscribe((result) => {
      if (result != "confirmed") { return; }

      const destinationTimeZoneId = this._toolService.getTimeZone()
      const idUsuario = this.decodeToken.idUsuario;
      const idProveedor = proveedor.id;

      if (FuseValidators.isEmptyInputValue(idProveedor)) {
        this._toolService.showWarning(DictionaryWarning.InvalidIdProveedor, DictionaryWarning.Tittle);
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

      if (FuseValidators.isEmptyInputValue(idProveedor)) {
        this._toolService.showWarning(DictionaryWarning.InvalidIdProveedor, DictionaryWarning.Tittle);
        return;
      }

      const request = new EliminarProveedorRequest();
      request.destinationTimeZoneIdActualizacion = destinationTimeZoneId;
      request.id = idProveedor;
      request.idUsuario = idUsuario;
      this.disabledAcciones = Flags.True;

      this._proveedorService.DeleteAsync(request).subscribe((response: ResponseDTO) => {

        if (response.code == ErrorCodigo.Advertencia) {
          this._toolService.showWarning(response.message, response.titleMessage);
          this.disabledAcciones = Flags.False;
          this.hideSkeleton();
          return;
        }

        if (response.success) {
          this._toolService.showSuccess(response.message, response.titleMessage);
          this.removeRowSelected(idProveedor);
          this.setPageSlice(this.allProveedorDataSource.data);
          this.disabledAcciones = Flags.False;
          this.getSkeletonCount();
          this.showSkeleton();
          this.GetAllByFilterAsync(Flags.False, Flags.False, Flags.False);
          return;
        }

        this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
        this.disabledAcciones = Flags.False;
      }, err => {
        this.hideSkeleton();
        this.disabledAcciones = Flags.False;
        this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
        console.log(err);
      });

    });
  }
 
  btnBuscar() {
    this.getSkeletonCount();
    this.showSkeleton();
    this.GetAllByFilterAsync(Flags.True, Flags.True, Flags.True);
  }

  sortingActivoData = (data: any, sortHeaderId: string) => {
    return this._toolService.sortingActivoData(data, sortHeaderId);
  };

  setPageSlice(data) {
    this.pageSlice.data = data.slice(Numeracion.Cero, Numeracion.Diez);
    if (this._paginator) {
      this._paginator.pageIndex = Numeracion.Cero;
      this._paginator.pageSize = Numeracion.Diez;
    }
  }

  isMobilSize(): boolean {
    return this._toolService.isMobilSize();
  }

  removeRowSelected(id: number) {
    const index = this.allProveedorDataSource.data.findIndex(proveedor => proveedor.id === id);
    if (index !== -1) {
      this.allProveedorDataSource.data.splice(index, Numeracion.Uno);
    }
  }
 
  obtenerInfouserInfoLogueado(): DecodedToken {
    return this._securityService.getDecodetoken();
  }

  closedDrawer() {
    this.matDrawer.close();
  }

  getSkeletonCount() {
    this.skeletonNumber = this.allProveedorDataSource.data.length == Numeracion.Cero ? Numeracion.Ocho : this.allProveedorDataSource.data.length + Numeracion.Uno
  }

  showSkeleton() {
    this.skeleton = Flags.Show
  }

  hideSkeleton() {
    this.skeleton = Flags.Hide
  }

}
