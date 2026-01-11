import { Injectable } from '@angular/core';
import { ApiService } from '../http/api.service';
import * as Url from '../../constants/api.constants';
import { Observable, tap } from 'rxjs';
import { ResponseDTO } from 'app/core/models/generic/response-dto.model';
import { UsuarioDTO } from 'app/core/models/usuario/response/usuario-dto.model';
import { ObtenerCotizacionRequest } from 'app/core/models/cotizacion/request/obtener-cotizacion-request';
import { CotizacionDTO } from 'app/core/models/cotizacion/response/cotizacion-dto';
import { RegistrarCotizacionRequest } from 'app/core/models/cotizacion/request/registrar-cotizacion-request';
import { AnularCotizacionRequest } from 'app/core/models/cotizacion/request/anular-cotizacion-request';
import { ObtenerCotizacionesVencidasRequest } from 'app/core/models/cotizacion/request/obtener-cotizaciones-vencidas-request';

@Injectable({
    providedIn: 'root'
})
export class CotizacionService {

    constructor(private apiService: ApiService) { }

    GetAllByFilterAsync(request: ObtenerCotizacionRequest): Observable<CotizacionDTO[]> {
        return this.apiService.post(Url.Cotizacion.GetAllByFilterAsync, request)
            .pipe(tap(data => data));
    }

    UpdateVencidasAsync(request: ObtenerCotizacionesVencidasRequest): Observable<ResponseDTO> {
        return this.apiService.post(Url.Cotizacion.UpdateVencidasAsync, request)
            .pipe(tap(data => data));
    }
 
    GetAllUsuariosAsync(): Observable<UsuarioDTO[]> {
        return this.apiService.query(Url.Cotizacion.GetAllUsuariosAsync, {})
            .pipe(tap(data => data));
    }

    InsertAsync(request: RegistrarCotizacionRequest): Observable<ResponseDTO> {
        return this.apiService.post(Url.Cotizacion.InsertAsync, request)
            .pipe(tap(data => data));
    }

    AnulaAsync(request: AnularCotizacionRequest): Observable<ResponseDTO> {
        return this.apiService.post(Url.Cotizacion.AnulaAsync, request)
            .pipe(tap(data => data));
    }
 
}
