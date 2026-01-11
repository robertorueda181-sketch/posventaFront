export class CotizacionDTO {
    idCotizacion: number;
    numeroCotizacion: string;
    nombreCliente: string;
    correoCliente: string;
    correoUsuario: string;
    fechaCotizacion: Date;
    fechaVencimiento: Date;
    totalCotizacion: number;
    estado: boolean;
    codEstado: string;
    descripcionEstado: string;
    urlComprobante: string;
}