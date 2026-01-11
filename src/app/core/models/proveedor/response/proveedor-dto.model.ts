

export class ProveedorDTO {
        id: number;
        numeroDocumento: string;
        razonSocial: string;
        nombreComercial: string;
        correoElectronico: string;
        celular: string;
        direccion: string;
        urlLogo: string;
        fechaRegistro: Date;
        fechaActualizacion?: Date;
        activo: boolean;
}