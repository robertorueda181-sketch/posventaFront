import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatPaginator, MatPaginatorIntl } from '@angular/material/paginator';
import { SpanishMetodoPagoPaginatorService } from 'app/core/services/paginator/inventario/metodopago/spanish-lista-metodopago-paginator.service';
import { DecodedToken } from 'app/core/models/auth/response/decode-token-dto.model';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ArchivoExcel, DictionaryInfo, ErrorCodigo, Flags, ImagenesUrl, Numeracion } from 'app/core/resource/dictionary.constants';
import { MatSort } from '@angular/material/sort';
import { MatDrawer } from '@angular/material/sidenav';
import { ToolService } from 'app/core/services/tool/tool.service';
import { FuseConfirmationService } from '@fuse/services/confirmation';
import { MatDialog } from '@angular/material/dialog';
import { SecurityService } from 'app/core/auth/auth.service';
import { MatTableDataSource } from '@angular/material/table';
import { Subject } from 'rxjs';
import { ObtenerMetodoPagoRequest } from 'app/core/models/inventario/metodopago/request/obtener-metodopago-request.model';
import { DictionaryErrors, DictionaryWarning } from 'app/core/resource/dictionaryError.constants';
import { MetodoPagosDTO } from 'app/core/models/inventario/metodopago/response/metodopagos-dto.model';
import { FuseValidators } from '@fuse/validators';
import { ActualizarActivoMetodoPagoRequest } from 'app/core/models/inventario/metodopago/request/actualizar-activo-metodopago-request.model';
import { ResponseDTO } from 'app/core/models/generic/response-dto.model';
import { RegistroMetodopagoPageComponent } from './modals/registro-metodopago-page/registro-metodopago-page.component';
import { ModificaMetodopagoPageComponent } from './modals/modifica-metodopago-page/modifica-metodopago-page.component';
import { DetalleMetodopagoPageComponent } from './modals/detalle-metodopago-page/detalle-metodopago-page.component';
import { EliminarMetodoPagoRequest } from 'app/core/models/inventario/metodopago/request/eliminar-metodopago-request.model';
import * as XLSX from 'xlsx-js-style';
import { MetodoPagoService } from 'app/core/services/metodopago/metodopago.service';

@Component({
    selector: 'app-metodopago-page',
    templateUrl: './lista-metodopago-page.component.html',
    styleUrl: './lista-metodopago-page.component.scss',
    providers: [
        {
            provide: MatPaginatorIntl,
            useClass: SpanishMetodoPagoPaginatorService,
        }
    ],
})

export class ListaMetodopagoPageComponent implements OnInit, AfterViewInit, OnDestroy {

    private decodeToken: DecodedToken;
    private configForm: UntypedFormGroup;

    public disabledAcciones: boolean = Flags.False;
    public disabledBuscar: boolean = Flags.False;
    public disabledExportar: boolean = Flags.False;

    public skeleton: boolean = Flags.False;
    public skeletonNumber: number = Numeracion.Ocho;

    public textoResultadoTable: string = "";

    public imgNoDataUltimosRegistros: string = ImagenesUrl.noDataUltimosRegistros;

    @ViewChild('metodopagoTable', { read: MatSort })
    private metodopagoTableMatSort: MatSort;

    @ViewChild('matDrawer')
    private matDrawer: MatDrawer;

    filtroMetodoPagoForm: UntypedFormGroup;

    @ViewChild(MatPaginator) private _paginator: MatPaginator;

    public pageSlice: MatTableDataSource<MetodoPagosDTO> = new MatTableDataSource();
    public allMetodoPagoDataSource: MatTableDataSource<MetodoPagosDTO> = new MatTableDataSource();
    public metodopagoTableColumns: string[] = ['nombre', 'descripcion', 'orden','fechaRegistro', 'activarDesactivar', 'acciones'];
    private _unsubscribeAll: Subject<any> = new Subject<any>();

    constructor(
        private _formBuilder: UntypedFormBuilder,
        private _securityService: SecurityService,
        private _metodopagoService: MetodoPagoService,
        private _matDialog: MatDialog,
        private _fuseConfirmationService: FuseConfirmationService,
        private _toolService: ToolService,) {
    }

    ngAfterViewInit() {
        this.allMetodoPagoDataSource.sort = this.metodopagoTableMatSort;
        this.allMetodoPagoDataSource.paginator = this._paginator;
    }

    ngOnDestroy() {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    ngOnInit() {
        this.formFiltros();
        this.showSkeleton();
        this.GetAllByFilterAsync(Flags.False, Flags.False, Flags.True);
    }

    formFiltros() {
        this.decodeToken = this.obtenerInfouserInfoLogueado();
        this.filtroMetodoPagoForm = this._formBuilder.group({
            nombre: [''],
            descripcion: ['', [Validators.maxLength(Numeracion.DoscientosCincuenta)]],
            color: ['', []],
            orden: ['', [Validators.maxLength(Numeracion.Cincuenta)]]
        });
    }

    GetAllByFilterAsync(disabledBuscar: boolean, hideFilter: boolean, esBusquedaBoton: boolean) {
        const request = this.obtenerRequest();

        this.disabledBuscar = disabledBuscar;

        this._metodopagoService.GetAllByFilterAsync(request).subscribe((response: MetodoPagosDTO[]) => {
            this.allMetodoPagoDataSource.data = response;
            this.pageSlice.data = [];
            if (this.allMetodoPagoDataSource.data.length > Numeracion.Cero) {
                this.disabledExportar = Flags.False;
                this.setPageSlice(this.allMetodoPagoDataSource.data);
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
            this.disabledExportar = Flags.True;
            console.log(err);
            if (hideFilter) {
                this.closedDrawer();
            }
        });
    }

    UpdateActivoAsync(metodopago: MetodoPagosDTO, isChecked: boolean): void {

        const destinationTimeZoneId = this._toolService.getTimeZone()
        const idUsuario = this.decodeToken.idUsuario;
        const idCategoria = metodopago.id;

        if (FuseValidators.isEmptyInputValue(idCategoria)) {
            this._toolService.showWarning(DictionaryWarning.InvalidCategoria, DictionaryWarning.Tittle);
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

        const request = new ActualizarActivoMetodoPagoRequest();
        request.destinationTimeZoneIdActualizacion = destinationTimeZoneId;
        request.id = idCategoria;
        request.idUsuario = idUsuario;
        request.activo = isChecked;
        this.disabledAcciones = Flags.True;
        this._metodopagoService.UpdateActivoAsync(request).subscribe((response: ResponseDTO) => {
            if (response.success) {
                const data = this.allMetodoPagoDataSource.data;
                const metodopagoToUpdate = data.find(item => item.id === metodopago.id);
                if (metodopagoToUpdate) {
                    metodopagoToUpdate.activo = isChecked;
                }
                this.allMetodoPagoDataSource.data = data;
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

    onShowFormRegistrarMetodopago() {
        const dialogRef = this._matDialog.open(RegistroMetodopagoPageComponent, {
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

    onShowFormModificaMetodopago(metodopago: MetodoPagosDTO) {
        const dialogRef = this._matDialog.open(ModificaMetodopagoPageComponent, {
            data: {
                metodopago: metodopago,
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

    onShowFormDetalleMetodoPago(metodopago: MetodoPagosDTO) {
        this.showFormDetalleMetodoPagoDialog(metodopago);
    }

    showFormDetalleMetodoPagoDialog(metodopago: MetodoPagosDTO) {
        this._matDialog.open(DetalleMetodopagoPageComponent, {
            autoFocus: Flags.False,
            data: {
                metodopago: metodopago,
            }
        });
    }

    DeleteAsync(metodopago: MetodoPagosDTO) {
        this.configForm = this._formBuilder.group({
            title: 'Borrar Método de Pago',
            message: '¿Seguro que quieres borrar el Método de Pago ' + metodopago.nombre + '?.',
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
            const idMetodoPago = metodopago.id;

            if (FuseValidators.isEmptyInputValue(idMetodoPago)) {
                this._toolService.showWarning(DictionaryWarning.InvalidMetodoPago, DictionaryWarning.Tittle);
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

            const request = new EliminarMetodoPagoRequest();
            request.destinationTimeZoneIdActualizacion = destinationTimeZoneId;
            request.id = idMetodoPago;
            request.idUsuario = idUsuario;
            this.disabledAcciones = Flags.True;

            this._metodopagoService.DeleteAsync(request).subscribe((response: ResponseDTO) => {

                if (response.code == ErrorCodigo.Advertencia) {
                    this._toolService.showWarning(response.message, response.titleMessage);
                    this.disabledAcciones = Flags.False;
                    this.hideSkeleton();
                    return;
                }

                if (response.success) {
                    this._toolService.showSuccess(response.message, response.titleMessage);
                    this.removeRowSelected(idMetodoPago);
                    this.setPageSlice(this.allMetodoPagoDataSource.data);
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

    onExportar() {
        if (this.pageSlice.data.length === Numeracion.Cero) { return; }

        const fileName = ArchivoExcel.NombreExcelExportarMetodoPago;
        const nameSheet = ArchivoExcel.NombreHojaExcelMetodoPago;

        const dataSource: MetodoPagosDTO[] = this.allMetodoPagoDataSource.data;
        const reportData: any[] = [];
        const metodopagoColors: { [key: number]: string } = {};

        dataSource.forEach(element => {

            const data = {
                "Nombre MetodoPago": element.nombre,
                "Descripcion": element.descripcion,
                "Fecha Registro": this._toolService.formatoFecha(element.fechaRegistro),
                "¿Activo?": element.activo == Flags.False ? "No" : "Si",
            };
            reportData.push(data);

            // Almacenar el color de la metodo pago
            if (element.color) {
                metodopagoColors[element.nombre] = element.color;
            }
        });

        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(reportData, {
            header: ["Nombre MetodoPago", "Descripcion", "Fecha Registro", "¿Activo?"]
        });

        const columnWidths = reportData.reduce((widths, row) => {
            Object.keys(row).forEach((key, i) => {
                const valueLength = row[key] ? row[key].toString().length : 20;
                widths[i] = Math.max(widths[i] || 20, valueLength);
            });
            return widths;
        }, []);

        ws['!cols'] = columnWidths.map(w => ({ width: w + Numeracion.Cuatro }));

        // Aplicar estilo a las cabeceras
        const headerKeys = ["A1", "B1", "C1", "D1"]; // Ajusta según tus columnas
        headerKeys.forEach(cell => {
            if (ws[cell]) {
                ws[cell].s = {
                    fill: { fgColor: { rgb: "4f46e5" } },
                    font: { bold: true, color: { rgb: "ffffff" } }, // Texto blanco y negrita
                    alignment: { horizontal: "center", vertical: "center" }, // Centrar texto en la cabecera

                };
            }
        });

        // Aplicar color dinámico de fondo a la columna "Categoría" (B)
        Object.keys(ws).forEach(cell => {
            const col = cell[0]; // Columna (A, B, C, etc.)
            const row = parseInt(cell.substring(1), 10); // Fila (1, 2, 3, etc.)
            if (!isNaN(row) && row > 1) { // Aplicar estilo solo a las filas de datos
                if (col === "A") { // Columna "Categoría"
                    const categoryName = ws[cell]?.v; // Obtener el nombre de la categoría
                    const categoryColor = metodopagoColors[categoryName]; // Buscar el color correspondiente
                    if (categoryColor) {
                        ws[cell].s = {
                            fill: { fgColor: { rgb: categoryColor.replace("#", "") } }, // Usar el color de la categoría
                            font: { color: { rgb: "ffffff" } } // Texto blanco
                        };
                    }
                }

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


    obtenerRequest(): ObtenerMetodoPagoRequest {

        const request = new ObtenerMetodoPagoRequest();

        request.nombre = this.filtroMetodoPagoForm.get('nombre').value == "" ? "" : this.filtroMetodoPagoForm.get('nombre').value;
        request.idUsuario = this.decodeToken.idUsuario;

        return request;
    }

    setPageSlice(data) {
        this.pageSlice.data = data.slice(Numeracion.Cero, Numeracion.Cinco);
        if (this._paginator) {
            this._paginator.pageIndex = Numeracion.Cero;
            this._paginator.pageSize = Numeracion.Cinco;
        }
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
        if (endIndex > this.allMetodoPagoDataSource.data.length) {
            endIndex = this.allMetodoPagoDataSource.data.length;
        }

        this.pageSlice.data = this.allMetodoPagoDataSource.data.slice(startIndex, endIndex);
    }


    closedDrawer() {
        this.matDrawer.close();
    }

    isMobilSize(): boolean {
        return this._toolService.isMobilSize();
    }

    removeRowSelected(id: number) {
        const index = this.allMetodoPagoDataSource.data.findIndex(ingresoEstado => ingresoEstado.id === id);
        if (index !== -1) {
            this.allMetodoPagoDataSource.data.splice(index, Numeracion.Uno);
        }
    }

    getSkeletonCount() {
        this.skeletonNumber = this.allMetodoPagoDataSource.data.length == Numeracion.Cero ? Numeracion.Ocho : this.allMetodoPagoDataSource.data.length + Numeracion.Uno
    }


    showSkeleton() {
        this.skeleton = Flags.Show
    }

    hideSkeleton() {
        this.skeleton = Flags.Hide
    }

}