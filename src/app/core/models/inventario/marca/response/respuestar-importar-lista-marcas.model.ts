export interface RespuestaImportarListaMarcasDTO {
  successMarca: boolean;
  nombre: string;
  descripcion: string;
  color: string;
  orden: number;
  fechaRegistro: Date;
  mensajeValidacion?: string;
}