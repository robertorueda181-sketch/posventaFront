import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatPaginator, MatPaginatorIntl } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { SecurityService } from 'app/core/auth/auth.service';
import { DecodedToken } from 'app/core/models/auth/response/decode-token-dto.model';
import { DetalleCotizacionDTO } from 'app/core/models/cotizacion/response/detalle-cotizacion-dto';
import { MonedaDTO } from 'app/core/models/parametro/moneda-dto.model';
import { DetalleVentaDTO } from 'app/core/models/venta/response/detalle-venta-dto.model';
import { Flags, Numeracion } from 'app/core/resource/dictionary.constants';
import { SpanishDetalleCotizacionPaginatorService } from 'app/core/services/paginator/cotizacion/detalle/spanish-detalle-cotizacion-paginator.service';
import { SpanishDetalleVentasPaginatorService } from 'app/core/services/paginator/ventas/detalle/spanish-detalle-ventas-paginator.service';
import { ToolService } from 'app/core/services/tool/tool.service';

@Component({
  selector: 'app-detalle-cotizacion-page',
  templateUrl: './detalle-cotizacion-page.component.html',
  styleUrl: './detalle-cotizacion-page.component.scss',
  providers: [
    {
      provide: MatPaginatorIntl,
      useClass: SpanishDetalleCotizacionPaginatorService,
    }
  ],
})
export class DetalleCotizacionPageComponent implements OnInit {

  public pageSlice: MatTableDataSource<DetalleCotizacionDTO> = new MatTableDataSource();
  public detalleCotizacionTableColumns: string[] = ['urlfotoproducto', 'nombreproducto', 'categoriaproducto', 'marcaproducto', 'precioproducto', 'cantidad', 'total',];
  public allDetalleCotizacionDataSource: MatTableDataSource<DetalleCotizacionDTO> = new MatTableDataSource();

  @ViewChild(MatPaginator) private _paginator: MatPaginator;
  @ViewChild('detalleCotizacionTable', { read: MatSort })
  private detalleCotizacionTableeMatSort: MatSort;
 
  public numeroCotizacion: string;

  public isCallingService: boolean = Flags.False;
  public monedaInfo: MonedaDTO;
  constructor(
    public matDialogRef: MatDialogRef<DetalleCotizacionPageComponent>,
    @Inject(MAT_DIALOG_DATA)
    public paramsForms: any,
    private _toolService: ToolService,
    private _securityService: SecurityService,
  ) {
  }

  ngOnInit(): void {
    this.monedaInfo = this.paramsForms.monedaInfo;
    this.allDetalleCotizacionDataSource.data = this.paramsForms.lstDetalleCotizacion;
    this.numeroCotizacion = this.paramsForms.numeroCotizacion;
    this.setPageSlice(this.paramsForms.lstDetalleCotizacion);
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
    if (endIndex > this.allDetalleCotizacionDataSource.data.length) {
      endIndex = this.allDetalleCotizacionDataSource.data.length;
    }

    this.pageSlice.data = this.allDetalleCotizacionDataSource.data.slice(startIndex, endIndex);
  }

  setPageSlice(data) {
    this.pageSlice.data = data.slice(Numeracion.Cero, Numeracion.Diez);
    if (this._paginator) {
      this._paginator.pageIndex = Numeracion.Cero;
      this._paginator.pageSize = Numeracion.Diez;
    }
  }

  ngAfterViewInit() {
    this.allDetalleCotizacionDataSource.sort = this.detalleCotizacionTableeMatSort;
    this.allDetalleCotizacionDataSource.paginator = this._paginator;
  }
}
