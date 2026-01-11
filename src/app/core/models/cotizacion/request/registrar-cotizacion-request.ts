import { RegistrarDetalleCotizacionRequest } from "./registrar-detalle-cotizacion-request";

export class RegistrarCotizacionRequest {
    destinationTimeZoneIdRegistro: string;
    flgEnviarComprobante: boolean;
    notaAdicional: string;
    idUsuario: string;
    idCliente: number;
    fechaRegistroCotizacion: Date;
    fechaVencimientoCotizacion: Date;
    lstDetalleCotizacion: RegistrarDetalleCotizacionRequest[];
}