export class VentaDTO {
    idVenta: number;
    numeroVenta: string;
    nombreCliente: string;
    correoUsuario: string;
    metodoPago: string;
    fechaVenta: Date;
    totalVenta: number;
    urlBoletaFactura: string;
    estado: boolean;
    colorMetodoPago: string;
}
