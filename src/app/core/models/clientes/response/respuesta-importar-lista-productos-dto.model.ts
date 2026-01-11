export interface RespuestaImportarListaClientesDTO {
  successCliente: boolean;
  idTipoDocumento: number;
  tipoDocumento: string;
  numeroDocumento: string;
  nombres: string;
  apellidos: string;
  idGenero: number;
  genero: string;
  correoElectronico: string;
  celular?: string;
  direccion?: string;
  activo: boolean;
  estado: boolean;
  motivoAnulacion?: string;
  fechaRegistro: Date;
  fechaActualizacion?: Date;
  fechaAnulacion?: Date;
  mensajeValidacion?: string;
}
