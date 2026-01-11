import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Observable, Subject, forkJoin, of } from 'rxjs';
import { DictionaryErrors, DictionaryWarning } from 'app/core/resource/dictionaryError.constants';
import { DictionaryInfo, Flags, ImagenesUrl, Numeracion, StatusCode } from 'app/core/resource/dictionary.constants';
import { SecurityService } from 'app/core/auth/auth.service';
import { ToolService } from 'app/core/services/tool/tool.service';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';;
import { MatDrawer } from '@angular/material/sidenav';
import { DecodedToken } from 'app/core/models/auth/response/decode-token-dto.model';
import { MatSelect } from '@angular/material/select';
import { MonedaDTO } from 'app/core/models/parametro/moneda-dto.model';
import { ApexOptions } from 'ng-apexcharts';
import { ObtenerReporteProductoRequest } from 'app/core/models/venta/request/obtener-reporte-producto-request.model';
import { DetalleVentaService } from 'app/core/services/detalleventa/detalleventa.service';
 import { UsuarioDTO } from 'app/core/models/usuario/response/usuario-dto.model';
import { VentaService } from 'app/core/services/venta/venta.service';
import { UsuarioService } from 'app/core/services/usuario/usuario.service';
import { VentaAnalisisUsuariosDTO } from 'app/core/models/venta/response/reporte/usuario/venta-analisis-usuario-dto.model';
import { ObtenerReporteUsuarioRequest } from 'app/core/models/venta/request/obtener-reporte-usuario-request.model';
 
@Component({
    selector: 'app-reporte-ventas-usuarios-page',
    templateUrl: './reporte-ventas-usuarios-page.component.html',
    styleUrl: './reporte-ventas-usuarios-page.component.scss',
})

export class ReporteVentasUsuariosPageComponent implements OnInit, OnDestroy {

    @ViewChild('selectUsuarioItem') selectUsuarios: MatSelect;
    @ViewChild('matDrawer') matDrawer: MatDrawer;

    public disabledExportar: boolean = Flags.False;

    private decodeToken: DecodedToken = this.obtenerInfouserInfoLogueado();
    public monedaInfo: MonedaDTO = this.obtenerInfoMoneda();

    public isExportingReport: boolean = Flags.False;

    public currencyNumberFormat: Intl.NumberFormat;

    public chartEvolucionVentasUsuarioFecha: ApexOptions = {};
    public chartTotalizadoUsuarios: ApexOptions = {};
    public chartTopDiezUsuarios: ApexOptions = {};

    public disabledBuscar: boolean = Flags.False;

    public _unsubscribeAll: Subject<any> = new Subject<any>();
    public filtroAnalisisVentasForm: UntypedFormGroup;

    public ventasAnalisisDataSource: VentaAnalisisUsuariosDTO;

    public skeleton: boolean = Flags.False;
    public minDate: Date = this._toolService.getMinDateFIlter();
    public maxDate: Date = this._toolService.getMaxDateFIlter();

    public imgNoDataHome: string = ImagenesUrl.noDataHome;
    public textoResultado: string = DictionaryInfo.NoDataResult;

    public rangoFecha: string[];
    public filtroRangoFecha: string = "";
    public fechaInicio: Date;
    public fechaFin: Date;
    public allUsuarioSource: UsuarioDTO[];

    public esRolEDV: boolean = Flags.False;
    public esRolGerenteOBackOffice: boolean = Flags.False;
    public esGerente: boolean = Flags.False;
    public esRolSupervisor: boolean = Flags.False;

    constructor(
        private _securityService: SecurityService,
        private _formBuilder: UntypedFormBuilder,
        private _toolService: ToolService,
        private _detalleVentasService: DetalleVentaService,
        private _ventaService: VentaService,
        private _usuarioService: UsuarioService,
    ) { }

    ngOnInit(): void {
        this.formFiltros();
        this.showSkeleton();
        this.getResumen(Flags.False);

    }

    formFiltros() {
        this.filtroAnalisisVentasForm = this._formBuilder.group({
            fechaVentaInicio: [this._toolService.getStartDateOfYear(), [Validators.required]],
            fechaVentaFin: [this._toolService.getEndDateOfYear(), [Validators.required]],
            usuarios: [''],
        });
        this.currencyNumberFormat = this._toolService.getCurrencyNumberFormat(this.monedaInfo.codigoMoneda);

 
        let usuarios$: Observable<UsuarioDTO[]>;
              usuarios$ = this._ventaService.GetAllUsuariosAsync();
      
        forkJoin({
            dataUsuarios: usuarios$,

        }).subscribe({
            next: (response) => {
                this.allUsuarioSource = response.dataUsuarios;

                if (this.allUsuarioSource?.length) {
                    this.filtroAnalisisVentasForm.get('usuarios')?.setValue(this.allUsuarioSource);
                }

                this.disabledBuscar = Flags.False;

            },
            error: (err) => {

                this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
                this.disabledBuscar = Flags.False;
                this.disabledExportar = Flags.True;
                console.log(err);
            },
        });

    }

    getResumen(hideFilter: boolean) {
        this.showSkeleton();

        const request = this.obtenerRequest();
        this.disabledBuscar = Flags.True;
        this._detalleVentasService.GetAnalisisUsuariosByFilterAsync(request).subscribe((response: VentaAnalisisUsuariosDTO) => {
            this.ventasAnalisisDataSource = response;
            this.disabledBuscar = Flags.False;
            this.getFechaFiltroCadena();
            this.generateCharts();
            if (hideFilter) {
                this.closedDrawer();
            }
            this.hideSkeleton();
            if (response.distribucionVentasUsuario.totalVentasUsuarios.length > Numeracion.Cero) {
                this.disabledExportar = Flags.False;
            } else {
                this.disabledExportar = Flags.True;
            }
        }, err => {
            this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
            this.disabledBuscar = Flags.False;
            console.log(err);
            if (hideFilter) {
                this.closedDrawer();
            }
        });
    }

    generateCharts() {
        this.rangoFecha = this.getRangeDate();
        this.generarchartEvolucionVentasUsuarioFecha();
        this.generarchartTotalizadoUsuarios();
        this.generarChartTopDiezUsuarios();
    }

    getRangeDate(): string[] {
        return this.ventasAnalisisDataSource.evolucionVentasFecha.fechaVenta.map(fecha => this._toolService.formatoFecha(fecha));
    }

    generarchartEvolucionVentasUsuarioFecha() {
        const seriesData = this.ventasAnalisisDataSource.lstEvolucionVentasUsuarioFecha.map(Usuario => {
            return {
                color: Usuario.colorUsuario,
                name: Usuario.nombreUsuario,
                data: this.rangoFecha.map(fecha => {
                    const ventaEncontrado = Usuario.datosVentasAgrupados.find(g => this._toolService.formatoFecha(g.fechaVenta) === fecha);
                    return ventaEncontrado ? ventaEncontrado.montoVentaTotal : Numeracion.Cero;
                })
            };
        });

        this.chartEvolucionVentasUsuarioFecha = {
            series: seriesData,
            chart: {
                animations: {
                    enabled: false
                },
                type: "bar",
                height: 350,
                stacked: true,
                toolbar: {
                    show: false,
                },
            },
            noData: {
                text: 'Seleccione una categoría',
                align: 'center',
                verticalAlign: 'middle',
                style: {
                    color: '#000000',
                    fontSize: '14px'
                }
            },
            plotOptions: {
                bar: {
                    horizontal: false,
                    columnWidth: "55%",
                }
            },
            dataLabels: {
                enabled: false,
                style: {
                    fontSize: '12px',
                },
            },
            stroke: {
                show: true,
                width: 2,
                colors: ["transparent"]
            },
            xaxis: {
                categories: this.rangoFecha,
                labels: {
                    rotateAlways: true,
                    rotate: -45
                },

            },
            yaxis: {
                labels: {
                    formatter: (val: number) => {
                        return this.currencyNumberFormat.format(val);
                    },
                    style: {
                        fontSize: '12px',
                    }
                }
            },
            fill: {
                opacity: 1
            },
            tooltip: {
                enabled: true,
                y: {
                    formatter: (val: number) => {
                        return this.currencyNumberFormat.format(val);
                    },
                },
            },
        };

    }

    generarchartTotalizadoUsuarios(): void {
        const isMovilSize = this.isMobilSize();

        const totalVentas = this.ventasAnalisisDataSource.distribucionVentasUsuario.totalVentasUsuarios.reduce((acc, curr) => acc + curr, 0);

        this.chartTotalizadoUsuarios = {
            chart: {
                animations: {
                    enabled: false
                },
                type: "donut",
                fontFamily: 'inherit',
                foreColor: 'inherit',
                height: '95%',

            },
            responsive: [
                {
                    breakpoint: 600,
                    options: {
                        chart: {
                            width: '100%',
                            height: 350
                        },
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            ],
            labels: this.ventasAnalisisDataSource.distribucionVentasUsuario.nombreUsuarios,
            series: this.ventasAnalisisDataSource.distribucionVentasUsuario.totalVentasUsuarios,
            noData: {
                text: 'Seleccione una categoría',
                align: 'center',
                verticalAlign: 'middle',
                style: {
                    color: '#000000',
                    fontSize: '14px'
                }
            },
            colors: this.ventasAnalisisDataSource.distribucionVentasUsuario.coloresUsuarios,
            tooltip: {
                enabled: true,
                y: {
                    formatter: (val: number) => {
                        return this.currencyNumberFormat.format(val);
                    }
                }
            },
            dataLabels: {
                enabled: true
            },
            plotOptions: {
                pie: {
                    donut: {
                        labels: {
                            show: true,
                            name: {
                                show: false
                            },
                            value: {
                                show: true,
                                fontSize: isMovilSize ? '19px' : '22px',
                                color: '#494949',
                                offsetY: 0,
                                formatter: () => {
                                    return this.currencyNumberFormat.format(totalVentas);
                                }
                            },
                            total: {
                                show: true,
                                showAlways: true,
                                label: '',
                                fontSize: isMovilSize ? '19px' : '22px',
                                color: '#494949',
                                formatter: () => {
                                    return this.currencyNumberFormat.format(totalVentas);
                                }
                            }
                        }
                    }
                }
            }
        };
    }

    generarChartTopDiezUsuarios() {

        const currencyFormat = this._toolService.getCurrencyNumberFormat(this.monedaInfo.codigoMoneda);

        this.chartTopDiezUsuarios = {
            series: [{
                name: "Total",
                data: this.ventasAnalisisDataSource.topDiezUsuariosVentas.totalMontos
            }],
            noData: {
                text: 'Seleccione un Usuario',
                align: 'center',
                verticalAlign: 'middle',
                style: {
                    color: '#000000',
                    fontSize: '14px'
                }
            },
            colors: this.ventasAnalisisDataSource.topDiezUsuariosVentas.colores,
            chart: {
                animations: {
                    enabled: false
                },
                type: "bar",
                height: 350,
                toolbar: {
                    show: false,
                },
            },
            plotOptions: {
                bar: {
                    barHeight: "100%",
                    distributed: true,
                    horizontal: true,
                    dataLabels: {
                        position: "top"
                    }
                }
            },
            dataLabels: {
                enabled: true,
                textAnchor: "middle",
                formatter: function (val: number) {
                    return currencyFormat.format(val);
                },
                offsetY: -6,
                style: {
                    colors: ["#FFFFFF"],
                    fontSize: '12px',
                    fontWeight: 'bold',
                },
                dropShadow: {
                    enabled: true,
                    top: 1,
                    left: 1,
                    blur: 2,
                    color: '#000000',
                    opacity: 0.5
                }
            },
            stroke: {
                width: 1,
                colors: ["#fff"]
            },
            tooltip: {
                enabled: true,
                y: {
                    formatter: (val: number) => {
                        return currencyFormat.format(val);
                    },
                },
            },
            xaxis: {
                categories: this.ventasAnalisisDataSource.topDiezUsuariosVentas.usuarios,
                labels: {
                    show: false,
                    style: {
                        fontSize: "12px",
                    },
                    formatter: function (val: any) {
                        if (typeof val === 'number') {
                            return currencyFormat.format(val);
                        }
                        return val;
                    },
                },
            },
        };
    }

    getReportePorUsuarioAsync() {

        if (this.ventasAnalisisDataSource.distribucionVentasUsuario.totalVentasUsuarios.length == Numeracion.Cero && this.ventasAnalisisDataSource.distribucionVentasUsuario.totalVentasUsuarios.length == Numeracion.Cero) {
            return;
        }

        if (this.filtroAnalisisVentasForm.invalid) { return; }

        const request = this.obtenerRequestReporte();

        this.isExportingReport = Flags.True
        this._detalleVentasService.GetReportePorUsuariosAsync(request).subscribe((response: any) => {
            this.isExportingReport = Flags.False;
            if (response) {
                const fileURL = window.URL.createObjectURL(new Blob([response], { type: "application/vnd.ms-excel" }))
                const a = document.createElement('a')
                a.download = `Reporte_Venta_Por_Usuarios_${this.getFechaFiltroCadenaReporte()}.xlsx`;
                a.href = fileURL
                a.click()
                a.parentNode?.removeChild(a)
            }
        }, err => {
            if (err.status == StatusCode.Forbidden) {
                this._toolService.showWarning(DictionaryWarning.InvalidPermisos, DictionaryWarning.Tittle);
                this.isExportingReport = Flags.False = Flags.False;
                console.log(err);
                return;
            }
            this._toolService.showError(DictionaryErrors.Transaction, DictionaryErrors.Tittle);
            this.isExportingReport = Flags.False
            console.log(err);
        });
    }

    getFechaFiltroCadenaReporte(): string {
        const fechaInicio = this._toolService.formatoFecha(this.fechaInicio)
        const fechafin = this._toolService.formatoFecha(this.fechaFin)

        return `del_${fechaInicio}_hasta_${fechafin}`.trim();
    }

    isMobilSize(): boolean {
        return this._toolService.isMobilSize();
    }

    obtenerRequest(): ObtenerReporteUsuarioRequest {

        const request = new ObtenerReporteUsuarioRequest();

        request.destinationTimeZoneId = this._toolService.getTimeZone();

        request.idUsuario = this.decodeToken.idUsuario;
        request.fechaVentaInicio = this.filtroAnalisisVentasForm.get('fechaVentaInicio').value == "" ? null : this.filtroAnalisisVentasForm.get('fechaVentaInicio').value;
        request.fechaVentaFin = this.filtroAnalisisVentasForm.get('fechaVentaFin').value == "" ? null : this.filtroAnalisisVentasForm.get('fechaVentaFin').value;
        request.lstUsuarios = [];

        if (this.selectUsuarios) {
            const selectUsuarios = this.selectUsuarios.options.filter(x => x.selected == true && x.value != 0)
            selectUsuarios.forEach(element => {
                request.lstUsuarios?.push(element.value.id);
            });
        }

        this.fechaInicio = request.fechaVentaInicio
        this.fechaFin = request.fechaVentaFin

        return request;
    }

    obtenerRequestReporte(): ObtenerReporteUsuarioRequest {

        const request = new ObtenerReporteUsuarioRequest();

        request.destinationTimeZoneId = this._toolService.getTimeZone();

        request.idUsuario = this.decodeToken.idUsuario;
        request.fechaVentaInicio = this.filtroAnalisisVentasForm.get('fechaVentaInicio').value == "" ? null : this.filtroAnalisisVentasForm.get('fechaVentaInicio').value;
        request.fechaVentaFin = this.filtroAnalisisVentasForm.get('fechaVentaFin').value == "" ? null : this.filtroAnalisisVentasForm.get('fechaVentaFin').value;
        request.lstUsuarios = [];

        this.fechaInicio = request.fechaVentaInicio
        this.fechaFin = request.fechaVentaFin

        if (this.selectUsuarios) {
            const selectUsuarios = this.selectUsuarios.options.filter(x => x.selected == true && x.value != 0)
            selectUsuarios.forEach(element => {
                request.lstUsuarios?.push(element.value.id);
            });
        }
        return request;
    }

    getFechaFiltroCadena() {
        const fechaInicio = this._toolService.formatoFecha(this.fechaInicio)
        const fechafin = this._toolService.formatoFecha(this.fechaFin)

        this.filtroRangoFecha = `Desde ${fechaInicio} Hasta ${fechafin}`.trim();
    }

    obtenerInfouserInfoLogueado(): DecodedToken {
        return this._securityService.getDecodetoken();
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    closedDrawer() {
        this.matDrawer.close();
    }

    showSkeleton() {
        this.skeleton = Flags.Show
    }

    hideSkeleton() {
        this.skeleton = Flags.Hide
    }

    obtenerInfoMoneda(): MonedaDTO {
        return this._securityService.getMonedaStorage();
    }
}
