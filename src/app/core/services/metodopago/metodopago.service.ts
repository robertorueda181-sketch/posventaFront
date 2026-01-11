import { Injectable } from "@angular/core";
import { ApiService } from "../http/api.service";
import { ObtenerMetodoPagoRequest } from "app/core/models/inventario/metodopago/request/obtener-metodopago-request.model";
import { MetodoPagosDTO } from "app/core/models/inventario/metodopago/response/metodopagos-dto.model";
import { ResponseDTO } from "app/core/models/generic/response-dto.model";
import { ActualizarMetodoPagoRequest } from "app/core/models/inventario/metodopago/request/actualizar-metodopago-request.model";
import { EliminarMetodoPagoRequest } from "app/core/models/inventario/metodopago/request/eliminar-metodopago-request.model";
import * as Url from '../../constants/api.constants';
import { ActualizarActivoMetodoPagoRequest } from "app/core/models/inventario/metodopago/request/actualizar-activo-metodopago-request.model";
import { Observable, tap } from "rxjs";
import { RegistrarMetodoPagoRequest } from "app/core/models/inventario/metodopago/request/registrar-metodopago-request.model";

@Injectable({
    providedIn: 'root'
})

export class MetodoPagoService {

    constructor(private apiService: ApiService) { }

     GetAllByFilterAsync(request: ObtenerMetodoPagoRequest): Observable<MetodoPagosDTO[]> {
        return this.apiService.query(Url.MetodoPago.GetAllByFilterAsync, request)
            .pipe(tap(data => data));
    }
 
    GetAllForComboBoxAsync(): Observable<MetodoPagosDTO[]> {
        return this.apiService.query(Url.MetodoPago.GetAllForComboBoxAsync, {})
            .pipe(tap(data => data));
    }

    InsertAsync(request: RegistrarMetodoPagoRequest): Observable<ResponseDTO> {
        return this.apiService.post(Url.MetodoPago.InsertAsync, request)
            .pipe(tap(data => data));
    }

    UpdateAsync(request: ActualizarMetodoPagoRequest): Observable<ResponseDTO> {
        return this.apiService.post(Url.MetodoPago.UpdateAsync, request)
            .pipe(tap(data => data));
    }

    DeleteAsync(request: EliminarMetodoPagoRequest): Observable<ResponseDTO> {
        return this.apiService.post(Url.MetodoPago.DeleteAsync, request)
            .pipe(tap(data => data));
    }

    UpdateActivoAsync(request: ActualizarActivoMetodoPagoRequest): Observable<ResponseDTO> {
        return this.apiService.post(Url.MetodoPago.UpdateActivoAsync, request)
            .pipe(tap(data => data));
    }

}
