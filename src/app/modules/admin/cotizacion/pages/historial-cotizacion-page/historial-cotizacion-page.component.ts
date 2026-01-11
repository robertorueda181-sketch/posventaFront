import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { forkJoin, Subject } from 'rxjs';
import { DictionaryErrors, DictionaryWarning } from 'app/core/resource/dictionaryError.constants';
import { ArchivoExcel, DictionaryInfo, ErrorCodigo, Flags, ImagenesUrl, Numeracion } from 'app/core/resource/dictionary.constants';
import { SecurityService } from 'app/core/auth/auth.service';
import { ToolService } from 'app/core/services/tool/tool.service';
import { MatPaginator, MatPaginatorIntl } from '@angular/material/paginator';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { MatDrawer } from '@angular/material/sidenav';
import { DecodedToken } from 'app/core/models/auth/response/decode-token-dto.model';
import * as XLSX from 'xlsx-js-style';
import { MatSelect } from '@angular/material/select';
import { MonedaDTO } from 'app/core/models/parametro/moneda-dto.model';
import { UsuarioDTO } from 'app/core/models/usuario/response/usuario-dto.model';
import { FuseConfirmationService } from '@fuse/services/confirmation';
import { FuseValidators } from '@fuse/validators';
import { ResponseDTO } from 'app/core/models/generic/response-dto.model';
import { MatDialog } from '@angular/material/dialog';
import { DetalleCotizacionPageComponent } from './modals/detalle-cotizacion-page/detalle-cotizacion-page.component';
import { CotizacionDTO } from 'app/core/models/cotizacion/response/cotizacion-dto';
import { CotizacionService } from 'app/core/services/cotizacion/cotizacion.service';
import { ObtenerCotizacionRequest } from 'app/core/models/cotizacion/request/obtener-cotizacion-request';
import { ObtenerDetalleCotizacionRequest } from 'app/core/models/cotizacion/request/obtener-detalle-cotizacion-request';
import { DetalleCotizacionService } from 'app/core/services/detallecotizacion/detallecotizacion.service';
import { DetalleCotizacionDTO } from 'app/core/models/cotizacion/response/detalle-cotizacion-dto';
import { AnularCotizacionRequest } from 'app/core/models/cotizacion/request/anular-cotizacion-request';
import { SpanishHistorialCotizacionPaginatorService } from 'app/core/services/paginator/cotizacion/historial/spanish-historial-cotizacion-paginator.service';
import { ObtenerCotizacionesVencidasRequest } from 'app/core/models/cotizacion/request/obtener-cotizaciones-vencidas-request';

@Component({
    selector: 'app-historial-cotizacion-page',
    templateUrl: './historial-cotizacion-page.component.html',
    styleUrl: './historial-cotizacion-page.component.scss',
    providers: [
        {
            provide: MatPaginatorIntl,
            useClass: SpanishHistorialCotizacionPaginatorService,
        }
    ],
})

export class HistorialCotizacionPageComponent implements OnInit, AfterViewInit, OnDestroy {

    @ViewChild('selectUsuarioItem') selectUsuarioItem: MatSelect;

    @ViewChild('historialCotizacionTable', { read: MatSort })
    private historialCotizacionTableMatSort: MatSort;

    @ViewChild('matDrawer')
    private matDrawer: MatDrawer;

    @ViewChild(MatPaginator) private _paginator: MatPaginator;
    private decodeToken: DecodedToken = this.obtenerInfouserInfoLogueado();
    public monedaInfo: MonedaDTO = this.obtenerInfoMoneda();
    private configForm: UntypedFormGroup;

    public disabledAcciones: boolean = Flags.False;
    public disabledBuscar: boolean = Flags.False;
    public disabledExportar: boolean = Flags.False;

    public skeleton: boolean = Flags.False;
    public skeletonNumber: number = Numeracion.Ocho;

    public textoResultadoTable: string = "";

    public imgNoDataUltimosRegistros: string = ImagenesUrl.noDataUltimosRegistros;

    filtroCotizacionForm: UntypedFormGroup;

    public minDate: Date = this._toolService.getMinDateFIlter();
    public maxDate: Date = this._toolService.getMaxDateFIlter();

    public pageSlice: MatTableDataSource<CotizacionDTO> = new MatTableDataSource();
    public allUsuarioSource: UsuarioDTO[];
    public allHistorialCotizacionDataSource: MatTableDataSource<CotizacionDTO> = new MatTableDataSource();
    public historialCotizacionTableColumns: string[] = ['numeroCotizacion', 'nombreCliente', 'correoCliente', 'correoUsuario', 'fechaCotizacion', 'fechaVencimiento', 'totalCotizacion', 'estado', 'acciones'];
    private _unsubscribeAll: Subject<any> = new Subject<any>();

    constructor(
        private _matDialog: MatDialog,
        private _fuseConfirmationService: FuseConfirmationService,
        private _formBuilder: UntypedFormBuilder,
        private _securityService: SecurityService,
        private _cotizacionService: CotizacionService,
        private _detallecotizacionService: DetalleCotizacionService,
        private _toolService: ToolService) {
    }

    ngAfterViewInit() {
        this.allHistorialCotizacionDataSource.sort = this.historialCotizacionTableMatSort;
    }

    ngOnDestroy() {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    ngOnInit() {
        this.formFiltros();
        this.showSkeleton();
        this.getFilterComboConsulta();
    }

    formFiltros() {
        this.decodeToken = this.obtenerInfouserInfoLogueado();
        this.filtroCotizacionForm = this._formBuilder.group({
            usuarios: [''],
            numeroCotizacion: [''],
            fechaCotizacionInicio: [this._toolService.getStartDateOfYear()],
            fechaCotizacionFin: [this._toolService.getEndDateOfYear()],
            montoCotizacionInicio: [''],
            montoCotizacionFin: [''],
        });
    }

    getFilterComboConsulta() {

        const cotizacionVencidasRequest = new ObtenerCotizacionesVencidasRequest();
        cotizacionVencidasRequest.destinationTimeZoneId = this._toolService.getTimeZone();
        cotizacionVencidasRequest.idUsuario = this.decodeToken.idUsuario;

        forkJoin({
            dataUsuarios: this._cotizacionService.GetAllUsuariosAsync(),
            dataCotizacion: this._cotizacionService.UpdateVencidasAsync(cotizacionVencidasRequest),
        }).subscribe({
            next: (response) => {

                this.allUsuarioSource = response.dataUsuarios;

                this.filtroCotizacionForm.get('usuarios')?.setValue(this.allUsuarioSource);

                this.GetAllHistorialCotizacionByFilterAsync(Flags.False, Flags.False);
            },
            error: (err) => {
                this.hideSkeleton();
                this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
                this.disabledBuscar = Flags.False;
                this.disabledExportar = Flags.True;
                console.log(err);
            },
        });
    }

    GetAllHistorialCotizacionByFilterAsync(disabledBuscar: boolean, hideFilter: boolean) {

        const request = this.obtenerRequest();
        this.disabledBuscar = disabledBuscar;

        this._cotizacionService.GetAllByFilterAsync(request).subscribe((response: CotizacionDTO[]) => {
            this.allHistorialCotizacionDataSource.data = response;
            this.pageSlice.data = [];
            if (this.allHistorialCotizacionDataSource.data.length > Numeracion.Cero) {
                this.disabledExportar = Flags.False;
                this.setPageSlice(this.allHistorialCotizacionDataSource.data);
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

    showFormDetalleCotizacionDialog(cotizacion: CotizacionDTO) {

        const request = new ObtenerDetalleCotizacionRequest()
        const destinationTimeZoneId = this._toolService.getTimeZone()
        const idUsuario = this.decodeToken.idUsuario;
        const idCotizacion = cotizacion.idCotizacion;

        if (FuseValidators.isEmptyInputValue(idCotizacion)) {
            this._toolService.showWarning(DictionaryWarning.InvalidVenta, DictionaryWarning.Tittle);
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

        this.disabledAcciones = Flags.True;

        request.destinationTimeZoneId = destinationTimeZoneId;
        request.idUsuario = idUsuario;
        request.idCotizacion = idCotizacion;

        this._detallecotizacionService.GetDetalleAsync(request).subscribe((response: DetalleCotizacionDTO[]) => {

            this.disabledAcciones = Flags.False;

            this._matDialog.open(DetalleCotizacionPageComponent, {
                autoFocus: Flags.False,
                data: {
                    lstDetalleCotizacion: response,
                    monedaInfo: this.monedaInfo,
                    numeroCotizacion: cotizacion.numeroCotizacion
                }
            });

        }, err => {
            this.hideSkeleton();
            this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
            this.disabledBuscar = Flags.False;
            this.disabledAcciones = Flags.False;
        });

    }

    AnulaAsync(cotizacion: CotizacionDTO) {
        this.configForm = this._formBuilder.group({
            title: 'Anular Cotizacion',
            message: '¿Seguro que quieres anular la cotizacion ' + cotizacion.numeroCotizacion + '?.',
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

            if (result !== "confirmed") return;

            const secondConfigForm = this._formBuilder.group({
                title: 'Recuperar Stock',
                message: '¿Deseas recuperar el stock de los productos de esta venta?',
                icon: this._formBuilder.group({
                    show: true,
                    name: 'heroicons_outline:information-circle',
                    color: 'primary',
                }),
                actions: this._formBuilder.group({
                    confirm: this._formBuilder.group({
                        show: true,
                        label: 'Sí, recuperar',
                        color: 'primary',
                    }),
                    cancel: this._formBuilder.group({
                        show: true,
                        label: 'No',
                    }),
                }),
                dismissible: true,
            });

            const secondDialogRef = this._fuseConfirmationService.open(secondConfigForm.value);

            secondDialogRef.afterClosed().subscribe((secondResult) => {

                const recuperarStock = (secondResult === 'confirmed');

                const destinationTimeZoneId = this._toolService.getTimeZone();
                const idUsuario = this.decodeToken.idUsuario;
                const idCotizacion = cotizacion.idCotizacion;

                if (FuseValidators.isEmptyInputValue(idCotizacion) ||
                    FuseValidators.isEmptyInputValue(destinationTimeZoneId) ||
                    FuseValidators.isEmptyInputValue(idUsuario)) {
                    this._toolService.showWarning(DictionaryWarning.InvalidVenta, DictionaryWarning.Tittle);
                    return;
                }

                const request = new AnularCotizacionRequest();
                request.destinationTimeZoneIdActualizacion = destinationTimeZoneId;
                request.id = idCotizacion;
                request.idUsuario = idUsuario;

                this.disabledAcciones = Flags.True;

                this._cotizacionService.AnulaAsync(request).subscribe((response: ResponseDTO) => {
                    if (response.code == ErrorCodigo.Advertencia) {
                        this._toolService.showWarning(response.message, response.titleMessage);
                        this.disabledAcciones = Flags.False;
                        this.hideSkeleton();
                        return;
                    }

                    if (response.success) {
                        this._toolService.showSuccess(response.message, response.titleMessage);
                        this.setPageSlice(this.allHistorialCotizacionDataSource.data);
                        this.disabledAcciones = Flags.False;
                        this.getSkeletonCount();
                        this.showSkeleton();
                        this.GetAllHistorialCotizacionByFilterAsync(Flags.True, Flags.True);
                        return;
                    }
                    this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
                    this.disabledAcciones = Flags.False;
                }, err => {
                    this.hideSkeleton();
                    this.disabledAcciones = Flags.False;
                    this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
                    console.error(err);
                });
            });
        });
    }

    btnBuscar() {
        this.getSkeletonCount();
        this.showSkeleton();
        this.GetAllHistorialCotizacionByFilterAsync(Flags.True, Flags.True);
    }

    onExportar() {

        if (this.pageSlice.data.length === Numeracion.Cero) { return; }

        const currencyFormatter = this._toolService.getCurrencyNumberFormat(this.monedaInfo.codigoMoneda);

        const fileName = ArchivoExcel.NombreExcelExportarCotizacion;
        const nameSheet = ArchivoExcel.NombreHojaExcelCotizacion;

        const dataSource: CotizacionDTO[] = this.allHistorialCotizacionDataSource.data;
        const reportData: any[] = [];

        dataSource.forEach(element => {

            const data = {
                "Número Cotizacion": element.numeroCotizacion,
                "Nombre Cliente": element.nombreCliente,
                "Correo Usuario": element.correoUsuario,
                "Fecha Cotizacion": this._toolService.formatoFecha(element.fechaCotizacion),
                "Total Cotizacion": currencyFormatter.format(element.totalCotizacion),
                "¿Anulado?": element.estado == Flags.True ? "No" : "Si",
            };
            reportData.push(data);
        });

        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(reportData, {
            header: ["Número Cotizacion", "Nombre Cliente", "Correo Usuario", "Fecha Cotizacion", "Total Cotizacion", "¿Anulado?"]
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

    verComprobante(cotizacion: CotizacionDTO): void {
        if (cotizacion) { window.open(cotizacion.urlComprobante, '_blank'); }
    }

    obtenerRequest(): ObtenerCotizacionRequest {

        const request = new ObtenerCotizacionRequest();

        request.destinationTimeZoneId = this._toolService.getTimeZone();
        request.idUsuario = this.decodeToken.idUsuario;
        request.lstUsuario = [];
        request.numeroCotizacion = this.filtroCotizacionForm.get('numeroCotizacion').value == "" ? null : this.filtroCotizacionForm.get('numeroCotizacion').value;
        request.fechaCotizacionInicio = this.filtroCotizacionForm.get('fechaCotizacionInicio').value == "" ? null : this.filtroCotizacionForm.get('fechaCotizacionInicio').value;
        request.fechaCotizacionFin = this.filtroCotizacionForm.get('fechaCotizacionFin').value == "" ? null : this.filtroCotizacionForm.get('fechaCotizacionFin').value;
        request.montoCotizacionInicio = this.filtroCotizacionForm.get('montoCotizacionInicio').value == "" ? null : this.filtroCotizacionForm.get('montoCotizacionInicio').value;
        request.montoCotizacionFin = this.filtroCotizacionForm.get('montoCotizacionFin').value == "" ? null : this.filtroCotizacionForm.get('montoCotizacionFin').value;

        if (this.selectUsuarioItem) {
            const selectUsuario = this.selectUsuarioItem.options.filter(x => x.selected == true && x.value != 0)
            selectUsuario.forEach(element => {
                request.lstUsuario?.push(element.value.correoElectronico);
            });
        }

        return request;
    }

    obtenerInfouserInfoLogueado(): DecodedToken {
        return this._securityService.getDecodetoken();
    }

    obtenerInfoMoneda(): MonedaDTO {
        return this._securityService.getMonedaStorage();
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
        if (endIndex > this.allHistorialCotizacionDataSource.data.length) {
            endIndex = this.allHistorialCotizacionDataSource.data.length;
        }

        this.pageSlice.data = this.allHistorialCotizacionDataSource.data.slice(startIndex, endIndex);
    }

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

    closedDrawer() {
        this.matDrawer.close();
    }

    getSkeletonCount() {
        this.skeletonNumber = this.allHistorialCotizacionDataSource.data.length == Numeracion.Cero ? Numeracion.Ocho : this.allHistorialCotizacionDataSource.data.length + Numeracion.Uno
    }

    showSkeleton() {
        this.skeleton = Flags.Show
    }

    hideSkeleton() {
        this.skeleton = Flags.Hide
    }

}
