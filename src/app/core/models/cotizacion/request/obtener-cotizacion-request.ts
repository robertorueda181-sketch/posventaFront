export class ObtenerCotizacionRequest {
    destinationTimeZoneId: string;
    idUsuario: string;
    lstUsuario: string[];
    numeroCotizacion?: string;
    fechaCotizacionInicio?: Date;
    fechaCotizacionFin?: Date;
    montoCotizacionInicio: number;
    montoCotizacionFin: number;
}