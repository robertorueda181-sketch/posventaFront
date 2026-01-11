import { Injectable } from '@angular/core';
import { ApiService } from '../http/api.service';
import * as Url from '../../constants/api.constants';
import { Observable, tap } from 'rxjs';
import { DetalleVentaDTO } from 'app/core/models/venta/response/detalle-venta-dto.model';
import { ObtenerDetalleCotizacionRequest } from 'app/core/models/cotizacion/request/obtener-detalle-cotizacion-request';

@Injectable({
    providedIn: 'root'
})
export class DetalleCotizacionService {

    constructor(private apiService: ApiService) { }

    GetDetalleAsync(request: ObtenerDetalleCotizacionRequest): Observable<DetalleVentaDTO[]> {
        return this.apiService.query(Url.DetalleCotizacion.GetDetalleAsync, request)
            .pipe(tap(data => data));
    }
}
